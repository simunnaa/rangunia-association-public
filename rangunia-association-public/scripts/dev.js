import { build } from "vite";
await build();
// The local server uses loopback and HTTP regardless of Vite's production build mode.
process.env.NODE_ENV = "development";
await import("../server/start.js");
