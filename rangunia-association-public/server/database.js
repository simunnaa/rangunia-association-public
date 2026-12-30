import { MongoClient } from "mongodb";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { fail, values } from "./validation.js";

export function usernameOf(text) {
  const name = typeof text === "string" ? text.trim().toLowerCase() : "";
  if (!/^[a-z0-9][a-z0-9_.-]{2,39}$/.test(name))
    fail(
      "Use 3–40 letters, digits, hyphens, underscores or dots in the username.",
    );
  return name;
}
export async function hashPassword(password) {
  if (
    typeof password !== "string" ||
    password.trim().length < 12 ||
    Buffer.byteLength(password) > 72
  )
    fail("Use a password with at least 12 characters and at most 72 bytes.");
  return bcrypt.hash(password, 12);
}

export async function prepare(db, env, reset = false) {
  const topology = await db.command({ hello: 1 });
  if (!topology.setName && topology.msg !== "isdbgrid" && !topology.serviceId)
    throw new Error(
      "Use MongoDB Atlas or a MongoDB replica set. Transactions are required.",
    );
  const records = db.collection("records");
  await records.createIndexes([
    { key: { uniqueKey: 1 }, unique: true, sparse: true },
    {
      key: { "data.username": 1 },
      unique: true,
      partialFilterExpression: { kind: "admins" },
    },
    { key: { kind: 1, state: 1, created: -1 } },
    { key: { parent: 1 } },
    { key: { "data.image": 1 }, sparse: true },
    { key: { "data.portrait": 1 }, sparse: true },
  ]);
  await db
    .collection("sessions")
    .createIndexes([
      { key: { expires: 1 }, expireAfterSeconds: 0 },
      { key: { userId: 1 } },
    ]);
  await db.collection("changes").createIndex({ at: -1 });
  await db
    .collection("locks")
    .updateOne(
      { _id: "committee" },
      { $setOnInsert: { revision: 0 } },
      { upsert: true },
    );
  if (!(await db.listCollections({ name: "media" }).hasNext()))
    await db.createCollection("media").catch((e) => {
      if (e.code !== 48) throw e;
    });
  const existing = await records.findOne({ _id: "owner" });
  if (existing && !reset) return false;
  if (!env.ADMIN_EMAIL || !env.ADMIN_USERNAME || !env.ADMIN_PASSWORD)
    throw new Error(
      "Set ADMIN_EMAIL, ADMIN_USERNAME and ADMIN_PASSWORD for the first owner.",
    );
  const data = values("admins", {
    name: env.ADMIN_NAME || existing?.data?.name || "Association administrator",
    email: env.ADMIN_EMAIL,
    username: usernameOf(env.ADMIN_USERNAME),
  });
  const now = new Date().toISOString();
  const owner = {
    _id: "owner",
    kind: "admins",
    data,
    owner: true,
    state: "published",
    uniqueKey: "admins:" + data.email,
    version: randomUUID(),
    hash: await hashPassword(env.ADMIN_PASSWORD),
    created: existing?.created || now,
    updated: now,
  };
  if (!existing) await records.insertOne(owner);
  else
    await db.client.withSession((s) =>
      s.withTransaction(async () => {
        await records.replaceOne({ _id: "owner" }, owner, { session: s });
        await db
          .collection("sessions")
          .deleteMany({ userId: "owner" }, { session: s });
        await db
          .collection("changes")
          .insertOne(
            {
              id: randomUUID(),
              actor: "Server operator",
              action: "Owner reset",
              kind: "admins",
              at: now,
              target: "owner",
            },
            { session: s },
          );
      }),
    );
  return true;
}
export async function connect(env = process.env, reset = false) {
  if (!env.MONGO_URI)
    throw new Error("Set MONGO_URI in .env or the hosting environment.");
  const client = new MongoClient(env.MONGO_URI, {
    serverSelectionTimeoutMS: 12000,
    maxPoolSize: 16,
    appName: "rangunia-association",
  });
  try {
    await client.connect();
    const db = client.db(env.DB_NAME || "rangunia_association");
    const created = await prepare(db, env, reset);
    return { client, db, created };
  } catch (e) {
    await client.close();
    throw e;
  }
}
export function startupFailure(e) {
  const detail =
    e.status === 400 || /^(Set |Use MongoDB)/.test(e.message)
      ? e.message
      : e.code === 11000
        ? "Another account uses that username or email."
        : "Check the MongoDB URI, database permissions, network access and replica set. Error type " +
          e.name;
  console.error("Startup failed.", detail);
  process.exitCode = 1;
}
