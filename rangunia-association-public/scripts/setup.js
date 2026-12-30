import { copyFileSync, existsSync } from "node:fs";
if (!existsSync(".env")) {
  copyFileSync(".env.example", ".env");
  console.log(
    "Created .env. Set the MongoDB connection and first owner credentials, then run npm run setup again.",
  );
} else {
  await import("./create-admin.js");
  if (!process.exitCode) console.log("Database ready. Start with npm run dev.");
}
