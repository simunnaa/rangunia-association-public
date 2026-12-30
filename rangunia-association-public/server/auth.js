import { createHash, randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { hashPassword, usernameOf } from "./database.js";
import { fail, values } from "./validation.js";
import { rateLimit } from "express-rate-limit";
const duration = 12 * 60 * 60 * 1000;
const digest = (token) => createHash("sha256").update(token).digest("hex");
const dummy = bcrypt.hashSync(randomBytes(24).toString("hex"), 12);
const canCompare = (text) =>
  typeof text === "string" && Buffer.byteLength(text) <= 72;

export function installAuth(app, db, secure) {
  const sessions = db.collection("sessions"),
    records = db.collection("records");
  const cookie = secure ? "__Host-rangunia" : "rangunia";
  const options = { path: "/", secure, httpOnly: true, sameSite: "lax" };
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 15,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Please wait before trying again." },
  });
  app.use("/api", async (req, res, next) => {
    const token = req.headers.cookie
      ?.split(/;\s*/)
      .find((s) => s.startsWith(cookie + "="))
      ?.slice(cookie.length + 1);
    if (token && /^[a-f0-9]{64}$/.test(token)) {
      req.sessionId = digest(token);
      const session = await sessions.findOne({
        _id: req.sessionId,
        expires: { $gt: new Date() },
      });
      if (session) {
        const account = await records.findOne({
          _id: session.userId,
          version: session.version,
          state: "published",
          kind: "admins",
        });
        if (account)
          req.user = {
            ...account.data,
            admin: true,
            id: account._id,
            owner: !!account.owner,
            version: account.version,
          };
      }
    }
    next();
  });
  app.post("/api/auth/login", limiter, async (req, res) => {
    const { identifier, password } = req.body || {};
    const login =
      typeof identifier === "string"
        ? identifier.trim().toLowerCase().slice(0, 254)
        : "";
    const account =
      login &&
      (await records.findOne({
        kind: "admins",
        state: "published",
        $or: [{ "data.username": login }, { "data.email": login }],
      }));
    if (
      !canCompare(password) ||
      !(await bcrypt.compare(password, account?.hash || dummy)) ||
      !account
    )
      fail("Check your username or email and password.", 401);
    if (req.sessionId) await sessions.deleteOne({ _id: req.sessionId });
    const token = randomBytes(32).toString("hex");
    await sessions.insertOne({
      _id: digest(token),
      userId: account._id,
      version: account.version,
      expires: new Date(Date.now() + duration),
    });
    res
      .cookie(cookie, token, { ...options, maxAge: duration })
      .json({ ok: true });
  });
  app.post("/api/auth/logout", async (req, res) => {
    if (req.sessionId) await sessions.deleteOne({ _id: req.sessionId });
    res.clearCookie(cookie, options).json({ ok: true });
  });
  app.post("/api/auth/profile", limiter, async (req, res) => {
    if (!req.user) fail("Sign in again.", 403);
    const account = await records.findOne({
      _id: req.user.id,
      version: req.user.version,
    });
    const { currentPassword, newPassword, name, email, username } =
      req.body || {};
    if (
      !account ||
      !canCompare(currentPassword) ||
      !(await bcrypt.compare(currentPassword, account.hash))
    )
      fail("Check your current password.", 401);
    const data = values("admins", {
      name,
      email,
      username: usernameOf(username),
    });
    const hash = newPassword ? await hashPassword(newPassword) : account.hash;
    const now = new Date().toISOString();
    await db.client.withSession((session) =>
      session.withTransaction(async () => {
        const result = await records.updateOne(
          { _id: account._id, version: account.version },
          {
            $set: {
              data,
              hash,
              updated: now,
              uniqueKey: "admins:" + data.email,
              version: randomUUID(),
            },
          },
          { session },
        );
        if (!result.matchedCount)
          fail("Your account changed. Sign in again.", 409);
        await sessions.deleteMany({ userId: account._id }, { session });
        await db
          .collection("changes")
          .insertOne(
            {
              id: randomUUID(),
              target: account._id,
              actor: account.data.email,
              action: "Account updated",
              kind: "admins",
              at: now,
            },
            { session },
          );
      }),
    );
    res.clearCookie(cookie, options).json({ ok: true });
  });
}
