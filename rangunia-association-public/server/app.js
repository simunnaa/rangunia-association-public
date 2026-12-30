import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { change, unwrap } from "./change.js";
import { installAuth } from "./auth.js";
import { fail, publicRow } from "./validation.js";
import { defaults } from "../lib/association.js";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const visible = { state: "published", kind: { $nin: ["inbox", "admins"] } };
export function createApp(db, { secure = false, proxy = false } = {}) {
  const app = express(),
    records = db.collection("records");
  app.disable("x-powered-by");
  if (proxy) app.set("trust proxy", 1);
  app.use(
    helmet({
      strictTransportSecurity: secure ? undefined : false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'self'"],
          imgSrc: ["'self'", "data:", "blob:"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          fontSrc: ["'self'"],
          upgradeInsecureRequests: secure ? [] : null,
        },
      },
    }),
  );
  app.get("/health/live", (_req, res) => res.json({ ok: true }));
  app.get("/health/ready", async (_req, res) => {
    try {
      await db.command({ ping: 1 }, { timeoutMS: 4500 });
      res.json({ ok: true });
    } catch {
      res.status(503).json({ ok: false });
    }
  });
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    if (
      req.method === "POST" &&
      (!req.is("application/json") ||
        req.get("x-association") !== "1" ||
        req.get("sec-fetch-site") === "cross-site")
    )
      fail("Invalid request.", 403);
    next();
  });
  app.use("/api/auth", express.json({ limit: "12kb" }));
  installAuth(app, db, secure);
  async function settings() {
    return {
      ...defaults,
      ...(await records.findOne({ _id: "settings" }))?.data,
    };
  }
  app.get("/api/portal", async (req, res) => {
    const { user } = req;
    if (req.query.admin === "1") {
      if (!user) fail("Please sign in.", 403);
      const rows = await records
        .find(
          {
            owner: { $ne: true },
            ...(!user.owner ? { kind: { $ne: "admins" } } : {}),
          },
          { projection: { hash: 0 } },
        )
        .sort({ created: -1 })
        .toArray();
      const log = await db
        .collection("changes")
        .find({}, { projection: { _id: 0 } })
        .sort({ at: -1 })
        .limit(100)
        .toArray();
      return res.json({
        items: rows.map(unwrap),
        user,
        log,
        config: await settings(),
      });
    }
    const config = await settings();
    if (config.maintenance && !user)
      return res.json({
        items: [],
        config: { ...defaults, maintenance: true },
      });
    const rows = await records
      .find({
        state: "published",
        kind: { $nin: ["inbox", "admins", "settings"] },
      })
      .sort({ created: -1 })
      .toArray();
    const terms = new Set(
      rows.filter((r) => r.kind === "committees").map((r) => r._id),
    );
    const items = rows
      .filter((r) => !r.parent || terms.has(r.parent))
      .map((r) => publicRow(unwrap(r)))
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    res.json({ items, config, admin: !!user });
  });
  app.get("/api/media", async (req, res) => {
    const id = req.query.id;
    if (typeof id !== "string" || !/^[a-f0-9-]{36}$/.test(id))
      fail("Image not found.", 404);
    const record = await records.findOne({
      $or: [{ "data.image": id }, { "data.portrait": id }],
      ...(req.user ? {} : visible),
    });
    if (
      !record ||
      (!req.user &&
        ((await settings()).maintenance ||
          (record.parent &&
            !(await records.findOne({
              _id: record.parent,
              kind: "committees",
              state: "published",
            })))))
    )
      fail("Image not found.", 404);
    const photo = await db.collection("media").findOne({ _id: id });
    if (!photo) fail("Image not found.", 404);
    res.type("image/webp").send(Buffer.from(photo.bytes.buffer));
  });
  const submissions = rateLimit({
    windowMs: 3600000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => !!req.user,
    message: { error: "Too many submissions. Please try again later." },
  });
  app.post(
    "/api/portal",
    submissions,
    express.json({ limit: 14500000 }),
    async (req, res) => {
      const result = await change(db, req.user, req.body);
      res.json(result);
    },
  );
  app.use("/api", (_req, res) =>
    res.status(404).json({ error: "Unknown endpoint." }),
  );
  app.use("/admin", (_req, res, next) => {
    res.set("X-Robots-Tag", "noindex, nofollow");
    next();
  });
  app.use(express.static(dist, { index: false }));
  app.get(/.*/, (req, res) => {
    if (path.extname(req.path)) return res.sendStatus(404);
    res
      .set("Cache-Control", "no-cache")
      .sendFile(path.join(dist, "index.html"));
  });
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.code === 11000)
      return res.status(409).json({
        error:
          req.body?.action === "apply"
            ? "This email is already in use for this directory. Contact the association to update a profile."
            : "A record already uses this email, username, page or committee number.",
      });
    if (err.type === "entity.too.large")
      return res.status(413).json({ error: "The upload is too large." });
    if (err.type === "entity.parse.failed")
      return res.status(400).json({ error: "Invalid form data." });
    if ((err.status >= 400 && err.status < 500) || err.status === 503)
      return res.status(err.status).json({ error: err.message });
    console.error("Request failed", err.name, err.code || "");
    res
      .status(500)
      .json({ error: "Could not complete this request. Please try again." });
  });
  return app;
}
