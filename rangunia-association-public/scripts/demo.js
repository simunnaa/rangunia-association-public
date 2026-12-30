// Disposable local preview. Never read a user's database URI or owner settings.
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import { createApp } from "../server/app.js";
import { connect } from "../server/database.js";
import { change } from "../server/change.js";

const port = Number(process.env.DEMO_PORT || 5051);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("Choose an available DEMO_PORT between 1 and 65535.");

const temp = await MongoMemoryReplSet.create({
  binary: { version: process.env.MONGOMS_VERSION || "7.0.24" },
  replSet: { count: 1, ip: "127.0.0.1", args: ["--nounixsocket"] },
});
let client, server, closing;
function stop() {
  return (closing ??= (async () => {
    if (server?.listening) await new Promise((resolve) => server.close(resolve));
    try {
      await client?.close();
    } finally {
      await temp.stop();
    }
  })());
}

try {
  const password = randomBytes(18).toString("base64url");
  const connection = await connect({
    MONGO_URI: temp.getUri(),
    DB_NAME: "rangunia_local_preview",
    ADMIN_USERNAME: "preview",
    ADMIN_EMAIL: "preview@example.test",
    ADMIN_PASSWORD: password,
    ADMIN_NAME: "Local preview",
  });
  client = connection.client;
  const owner = { admin: true, owner: true, email: "preview@example.test" };
  const save = (kind, data) =>
    change(connection.db, owner, { action: "save", kind, data, published: true });
  const university = "Shahjalal University of Science and Technology";
  await save("members", {
    name: "Nabil Hasan (Demo)", university, department: "Software Engineering",
    session: "2023-24", email: "student@example.test", showEmail: true,
  });
  await save("alumni", {
    name: "Sadia Afroz (Demo)", university, department: "Chemistry",
    session: "2018-19", profession: "Researcher",
    email: "graduate@example.test", showEmail: true,
  });
  await save("members", {
    name: "Tania Akter (Demo)", university: "University of Chittagong",
    department: "Bangla", session: "2024-25",
    email: "another@example.test", showEmail: false,
  });
  await save("posts", {
    type: "Notice", title: "Try the Admission Help Desk",
    date: new Date().toISOString().slice(0, 10), important: true,
    description: "Search for SUST to explore the sample profiles. All contact details are fictional.",
  });
  server = createApp(connection.db).listen(port, "127.0.0.1");
  await once(server, "listening");
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, stop);
  const origin = "http://127.0.0.1:" + port;
  console.log("Temporary demo with fictional records. Press Ctrl+C to discard changes.");
  console.log(origin + "/admission-help?campus=SUST");
  console.log(origin + "/admin");
  console.log("Temporary local login", "preview", password);
} catch (error) {
  await stop();
  throw error;
}
