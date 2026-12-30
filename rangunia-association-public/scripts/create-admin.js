import dotenv from "dotenv";
import { connect, startupFailure } from "../server/database.js";
dotenv.config({ quiet: true });
try {
  const reset = process.argv.includes("--reset-owner");
  const { client, created } = await connect(process.env, reset);
  console.log(
    created
      ? reset
        ? "Owner credentials set."
        : "Owner account created."
      : "An owner already exists. The credentials are unchanged.",
  );
  await client.close();
} catch (e) {
  startupFailure(e);
}
