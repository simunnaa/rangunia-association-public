import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import request from "supertest";
import { connect, prepare } from "../server/database.js";
import { createApp } from "../server/app.js";
import { defaults, name } from "../lib/association.js";

let rs, client, db, app, owner, visitor;
const password = () => randomBytes(20).toString("hex");
const initial = password();
const photo =
  "data:image/webp;base64," +
  readFileSync("public/seal.webp").toString("base64");
const identity = {
  name: "Test Applicant",
  university: "University of Chittagong",
  department: "Physics",
  session: "2022-2023",
  consent: true,
  email: "applicant@example.test",
  phone: "00000000000",
  gender: "Female",
  hometown: "Other",
  owner: true,
};
const send = (actor, body, endpoint = "/api/portal") =>
  actor.post(endpoint).set("X-Association", "1").send(body);
const login = (agent, identifier, pw) =>
  send(agent, { identifier, password: pw }, "/api/auth/login");
const portal = async (agent = visitor) =>
  (await agent.get("/api/portal").expect(200)).body;
const getAdmin = async (agent = owner) =>
  (await agent.get("/api/portal?admin=1").expect(200)).body;
const find = async (id) => (await getAdmin()).items.find((r) => r.id === id);
const save = async (kind, data, published = true, record = {}) =>
  (
    await send(owner, {
      kind,
      data,
      published,
      id: record.id,
      version: record.version,
      action: "save",
    }).expect(200)
  ).body.id;
const apply = (kind, data) => send(visitor, { action: "apply", kind, data });
const act = ({ kind, id, version }, action, extra = {}) =>
  send(owner, { kind, id, version, action, ...extra });

before(
  async () => {
    rs = await MongoMemoryReplSet.create({
      binary: { version: process.env.MONGOMS_VERSION || "7.0.24" },
      replSet: { count: 1, args: ["--nounixsocket"] },
    });
    ({ client, db } = await connect({
      MONGO_URI: rs.getUri(),
      DB_NAME: "rangunia_test",
      ADMIN_USERNAME: "testowner",
      ADMIN_EMAIL: "owner@example.test",
      ADMIN_PASSWORD: initial,
    }));
    app = createApp(db);
    visitor = request.agent(app);
    owner = request.agent(app);
    const result = await login(owner, "testowner", initial).expect(200);
    assert.match(result.headers["set-cookie"][0], /HttpOnly/);
    assert.match(result.headers["set-cookie"][0], /SameSite=Lax/);
  },
  { timeout: 240000 },
);
after(async () => {
  await client?.close();
  await rs?.stop();
});
test("Public and admin routes, game and both photographs are served locally", async () => {
  for (const route of [
    "/",
    "/about",
    "/advisors",
    "/members",
    "/members/apply",
    "/admission-help",
    "/alumni",
    "/executive-committee",
    "/events-notices",
    "/gallery",
    "/contact",
    "/developer",
    "/privacy",
    "/admin",
    "/admin/member-applications",
  ]) {
    const response = await visitor.get(route).expect(200);
    assert.ok(response.text.includes(name));
    assert.match(response.text, /type="module"/);
  }
  for (const asset of [
    "/gumai-beel.webp",
    "/karnaphuli.webp",
    "/seal.webp",
    "/photo-credits.html",
    "/penalty-shootout.html",
    "/football/game.js",
    "/health/ready",
  ])
    await visitor.get(asset).expect(200);
  assert.deepEqual((await portal()).items, []);
  assert.equal((await getAdmin()).user.owner, true);
  assert.equal(await prepare(db, {}), false);
});
test("Admin session, request origin, JSON method and anonymous access", async () => {
  await visitor.get("/api/portal?admin=1").expect(403);
  await visitor.post("/api/portal").send({ action: "apply" }).expect(403);
  await send(visitor, { action: "apply" })
    .set("Sec-Fetch-Site", "cross-site")
    .expect(403);
  await send(visitor, {
    action: "save",
    kind: "members",
    data: identity,
  }).expect(403);
  await login(visitor, "testowner", password()).expect(401);
  await send(owner, { action: "remove", kind: "admins", id: "owner" }).expect(
    403,
  );
});
test("Production sign-in issues a secure cookie and preserves the website security headers", async () => {
  const production = request(createApp(db, { secure: true, proxy: true }));
  const response = await login(production, "testowner", initial)
    .set("X-Forwarded-Proto", "https")
    .expect(200);
  assert.match(
    response.headers["set-cookie"][0],
    /^__Host-rangunia=.*; Secure/,
  );
  assert.match(
    response.headers["content-security-policy"],
    /script-src 'self'/,
  );
  assert.equal(response.headers["cache-control"], "private, no-store");
  await production.get("/health/ready").expect(200);
});
test("Form validation, cross-university identity and consent", async () => {
  for (const patch of [
    { consent: false },
    { university: "" },
    { department: "" },
    { name: "" },
    { session: "2021-25" },
    { facebook: "javascript:bad()" },
    { image: "data:image/webp;base64,AA==" },
  ]) {
    await apply("members", { ...identity, ...patch }).expect(400);
  }
});
test("A member photo stays private through review, then follows profile visibility", async () => {
  const id = (await apply("members", { ...identity, image: photo }).expect(200))
    .body.id;
  const pending = await find(id);
  assert.equal(pending.hometown, "Rangunia");
  assert.equal(pending.owner, undefined);
  assert.equal(pending.session, "2022–23");
  assert.equal(pending.state, "pending");
  assert.equal((await portal()).items.length, 0);
  const image = "/api/media?id=" + pending.image;
  await visitor.get(image).expect(404);
  await owner
    .get(image)
    .expect("Content-Type", /image\/webp/)
    .expect(200);
  await apply("members", identity).expect(409);
  await act(pending, "publish").expect(400);
  await act(pending, "approve").expect(200);
  await act(pending, "reject").expect(409);
  const rec = (await portal()).items[0];
  for (const key of [
    "email",
    "phone",
    "gender",
    "note",
    "version",
    "application",
    "state",
  ])
    assert.equal(rec[key], undefined);
  await visitor.get(image).expect(200);
  await act(await find(id), "hide").expect(200);
  await visitor.get(image).expect(404);
  const r = await find(id);
  await save("members", { ...r, showPhone: true, image: "" }, true, r);
  assert.equal((await portal()).items[0].phone, identity.phone);
  await owner.get(image).expect(404);
  assert.equal(await db.collection("media").countDocuments(), 0);
});
test("Alumni review, private rejection reason, reapplication, opt-in email and search data", async () => {
  const data = {
    ...identity,
    profession: "Teacher",
    university: "University of Dhaka",
    showEmail: true,
  };
  const first = (await apply("alumni", data).expect(200)).body.id;
  await act(await find(first), "reject", {
    note: "Update your session.",
  }).expect(200);
  assert.equal((await find(first)).note, "Update your session.");
  await act(await find(first), "publish").expect(400);
  const second = (await apply("alumni", data).expect(200)).body.id;
  await act(await find(second), "approve").expect(200);
  const result = (await portal()).items.filter((r) => r.kind === "alumni");
  assert.equal(result.length, 1);
  assert.equal(result[0].email, data.email);
  assert.equal(result[0].university, data.university);
  assert.equal(result[0].phone, undefined);
});
test("An applicant can stay in the directory without appearing on the help desk", async () => {
  const email = "admission-stage@example.test";
  const id = (
    await apply("members", {
      ...identity,
      email,
      hideFromAdmission: true,
    }).expect(200)
  ).body.id;
  const publicProfile = async () =>
    (await portal()).items.find((r) => r.id === id);
  assert.equal(await publicProfile(), undefined);
  await act(await find(id), "approve").expect(200);
  const hidden = await publicProfile();
  assert.equal(hidden.hideFromAdmission, true);
  assert.equal(hidden.phone, undefined);
  assert.equal(hidden.email, undefined);
  const record = await find(id);
  await save(
    "members",
    { ...record, hideFromAdmission: false, showEmail: true },
    true,
    record,
  );
  const visible = await publicProfile();
  assert.equal(visible.hideFromAdmission, false);
  assert.equal(visible.email, email);
  assert.equal(visible.phone, undefined);
  await act(await find(id), "remove").expect(200);
});
test("The inbox is private and supports read, unread and delete", async () => {
  const data = {
    name: "Visitor",
    subject: "Help",
    email: "test@example.test",
    message: "Private question",
    consent: true,
  };
  const id = (await apply("inbox", data).expect(200)).body.id;
  assert.equal((await find(id)).state, "unread");
  await act(await find(id), "read").expect(200);
  assert.equal((await find(id)).state, "read");
  assert.ok(!JSON.stringify(await portal()).includes(data.message));
  await act(await find(id), "unread").expect(200);
  await act(await find(id), "remove").expect(200);
  assert.equal(await find(id), undefined);
});
test("Only one current committee, linked officers, notices and gallery privacy", async () => {
  const a = await save("committees", {
    number: "1",
    term: "2025–26",
    current: true,
  });
  const b = await save("committees", {
    number: "2",
    term: "2026–27",
    current: true,
  });
  assert.equal((await find(a)).current, false);
  await act(await find(a), "current").expect(200);
  assert.equal((await find(b)).current, false);
  const common = {
    parent: a,
    title: "Hometown meeting",
    date: "2026-12-24",
    category: "Community",
  };
  const staff = await save("officers", {
    ...identity,
    parent: a,
    position: "Secretary",
  });
  const post = await save("posts", {
    ...common,
    type: "Notice",
    description: "Meeting details",
    important: true,
  });
  const pic = await save("gallery", { ...common, image: photo });
  const url = "/api/media?id=" + (await find(pic)).image;
  await visitor.get(url).expect(200);
  await act(await find(a), "remove").expect(409);
  await act(await find(a), "hide").expect(200);
  await visitor.get(url).expect(404);
  assert.ok(!(await portal()).items.some((r) => r.parent === a));
  await act(await find(a), "publish").expect(200);
  assert.equal((await portal()).items.filter((r) => r.parent === a).length, 3);
  for (const id of [staff, post, pic, a])
    await act(await find(id), "remove").expect(200);
});
test("Advisors, developers, events, slides, sponsors and headings can be managed", async () => {
  for (const [kind, data] of Object.entries({
    advisors: { ...identity, position: "Professor" },
    developers: { ...identity, position: "Web developer" },
    posts: {
      type: "Event",
      title: "Gathering",
      description: "Meet peers",
      date: "2027-02-12",
      time: "16:00",
    },
    slides: { title: "Rangunia", image: photo },
    sponsors: { name: "Student network", image: photo, portrait: photo },
    pages: {
      section: "Alumni",
      title: "Our graduates",
      description: "Find a mentor",
    },
  })) {
    const id = await save(kind, data, false);
    assert.ok(!(await portal()).items.some((r) => r.id === id));
    await act(await find(id), "publish").expect(200);
    assert.ok((await portal()).items.some((r) => r.id === id));
    await act(await find(id), "remove").expect(200);
  }
  assert.equal(await db.collection("media").countDocuments(), 0);
});
test("Settings, maintenance, form switches, and audit trail", async () => {
  await save("settings", {
    ...defaults,
    membersOpen: false,
    pauseAdmissionHelp: true,
    includeLocalPhotos: true,
  });
  await apply("members", identity).expect(400);
  assert.equal((await portal()).config.includeLocalPhotos, true);
  assert.equal((await portal()).config.pauseAdmissionHelp, true);
  await save(
    "settings",
    { ...defaults, maintenance: true },
    true,
    await find("settings"),
  );
  assert.deepEqual((await portal()).items, []);
  await apply("alumni", identity).expect(503);
  assert.ok((await getAdmin()).log.some((r) => r.action === "approve"));
  await save("settings", defaults, true, await find("settings"));
});
test("Owner manages other administrators without exposing credentials", async () => {
  const pw = password(),
    newAdmin = {
      name: "Editor",
      email: "editor@example.test",
      username: "editor",
      password: pw,
    };
  const id = await save("admins", newAdmin);
  const agent = request.agent(app);
  await login(agent, newAdmin.email, pw).expect(200);
  const payload = await getAdmin(agent);
  assert.equal(payload.user.owner, false);
  assert.ok(!payload.items.some((r) => r.kind === "admins"));
  assert.ok(!JSON.stringify(await getAdmin()).includes(pw));
  assert.ok(!(await find(id)).hash);
  await send(agent, { action: "save", kind: "admins", data: newAdmin }).expect(
    403,
  );
  await act(await find(id), "hide").expect(200);
  await agent.get("/api/portal?admin=1").expect(403);
  await login(agent, "editor", pw).expect(401);
  await act(await find(id), "publish").expect(200);
  await login(agent, "editor", pw).expect(200);
  await act(await find(id), "remove").expect(200);
  await agent.get("/api/portal?admin=1").expect(403);
});
test("React navigation, photo controls, application forms, admin review and public directory", async () => {
  const { exerciseInterface } = await import("./interface.js");
  await exerciseInterface(visitor, owner);
});
test("Account changes invalidate sessions and survive a new server instance", async () => {
  const newPassword = password();
  const data = {
    name: "Owner",
    username: "newowner",
    email: "new@example.test",
    currentPassword: initial,
    newPassword,
  };
  await send(
    owner,
    { ...data, currentPassword: "incorrect" },
    "/api/auth/profile",
  ).expect(401);
  await send(owner, data, "/api/auth/profile").expect(200);
  await owner.get("/api/portal?admin=1").expect(403);
  const other = request.agent(createApp(db));
  await login(other, data.email, initial).expect(401);
  await login(other, data.username, newPassword).expect(200);
  assert.equal((await getAdmin(other)).user.name, "Owner");
  assert.ok((await getAdmin(other)).items.some((r) => r.kind === "members"));
  await send(other, {}, "/api/auth/logout").expect(200);
  await other.get("/api/portal?admin=1").expect(403);
});
