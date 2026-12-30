import dotenv from "dotenv";
import { existsSync } from "node:fs";
import { connect, startupFailure } from "./database.js";
import { createApp } from "./app.js";
dotenv.config({ quiet: true });
async function start() {
  if (!existsSync(new URL("../dist/index.html", import.meta.url)))
    throw new Error("Set up the frontend first with npm run build.");
  const port = Number(process.env.PORT || 5050);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Set PORT to an available port number.");
  const { client, db, created } = await connect();
  if (created) console.log("Created the association owner.");
  const production =
    process.env.NODE_ENV === "production" || process.env.RENDER === "true";
  const server = createApp(db, {
    secure: production,
    proxy: process.env.RENDER === "true" || process.env.TRUST_PROXY === "1",
  }).listen(port, production ? "0.0.0.0" : "127.0.0.1", () => {
    console.log(
      production
        ? "Serving the Rangunia association on port " + port
        : "Website http://127.0.0.1:" +
            port +
            "   Admin http://127.0.0.1:" +
            port +
            "/admin",
    );
  });
  server.on("error", async (error) => {
    console.error("Cannot start server on port", port, error.code);
    await client.close();
    process.exitCode = 1;
  });
  const shutdown = () => {
    server.close(() => client.close());
    setTimeout(() => process.exit(1), 15000).unref();
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}
start().catch(startupFailure);
