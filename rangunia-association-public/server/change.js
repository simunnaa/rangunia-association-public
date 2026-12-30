import { randomUUID as uid } from "node:crypto";
import { defaults, schemas } from "../lib/association.js";
import { fail, values, photos } from "./validation.js";
import { usernameOf, hashPassword } from "./database.js";
const clean = (v) => (typeof v === "string" ? v.trim() : "");
export const unwrap = ({
  _id: id,
  data,
  kind,
  state,
  version,
  parent,
  current,
  created,
  application,
  note,
}) => ({
  ...data,
  id,
  kind,
  state,
  version,
  parent: parent || "",
  current: !!current,
  created,
  application: !!application,
  note: note || "",
});
export async function change(db, user, input) {
  if (!input || Array.isArray(input) || typeof input !== "object")
    fail("Invalid form data.");
  const { action, kind, version } = input,
    raw = input.data || {};
  if (typeof kind !== "string" || !Object.hasOwn(schemas, kind))
    fail("Unknown section.");
  const publicForm =
    action === "apply" && ["members", "alumni", "inbox"].includes(kind);
  if (!publicForm && (!user || (kind === "admins" && !user.owner)))
    fail("Administrator access required.", 403);
  const records = db.collection("records"),
    media = db.collection("media");
  return db.client.withSession((session) =>
    session.withTransaction(
      async () => {
        const opts = { session };
        const lookup = (id) => records.findOne({ _id: id }, opts);
        // Serialise edits to linked resources and committee changes across server instances.
        if (["committees", "posts", "gallery", "officers"].includes(kind)) {
          await db
            .collection("locks")
            .updateOne({ _id: "committee" }, { $inc: { revision: 1 } }, opts);
        }
        const config = { ...defaults, ...(await lookup("settings"))?.data };
        if (publicForm) {
          if (config.maintenance)
            fail("The association is taking a maintenance break.", 503);
          if (kind !== "inbox" && !config[kind + "Open"])
            fail("Applications are currently closed.");
          if (raw.consent !== true || raw.trap)
            fail("Please confirm your details.");
        } else {
          if (!user.admin || (kind === "admins" && !user.owner))
            fail("Administrator access required.", 403);
          if (
            ![
              "save",
              "remove",
              "approve",
              "reject",
              "read",
              "unread",
              "publish",
              "hide",
              "current",
            ].includes(action)
          )
            fail("Unknown operation.");
        }
        const supplied = publicForm ? "" : clean(input.id);
        const id = kind === "settings" ? "settings" : supplied || uid();
        const saved = supplied || kind === "settings" ? await lookup(id) : null;
        const old = saved && unwrap(saved);
        if (saved?.owner) fail("Use My account to edit the site owner.", 403);
        if ((old && old.kind !== kind) || (supplied && !old))
          fail("Record not found.", 404);
        if (old && old.version !== version)
          fail("This record changed. Refresh and try again.", 409);
        const time = new Date().toISOString(),
          next = uid(),
          added = [],
          removed = [];
        if (action !== "save" && !publicForm && !old)
          fail("Missing record.", 404);

        const sessions = db.collection("sessions");
        if (kind === "admins") await sessions.deleteMany({ userId: id }, opts);
        if (action === "remove") {
          if (kind === "settings") fail("Site settings cannot be deleted.");
          if (
            kind === "committees" &&
            (await records.findOne({ parent: id }, opts))
          )
            fail(
              "Move committee members, updates and photos before deleting this committee.",
              409,
            );
          await records.deleteOne({ _id: id }, opts);
          removed.push(...[old.image, old.portrait].filter(Boolean));
        } else {
          const edit = publicForm || action === "save";
          if (
            !publicForm &&
            kind === "inbox" &&
            !["read", "unread"].includes(action)
          )
            fail("Only read status can be changed.");
          if (
            !publicForm &&
            kind !== "inbox" &&
            ["read", "unread"].includes(action)
          )
            fail("Invalid status.");
          if (
            ["approve", "reject"].includes(action) &&
            (!old?.application || old.state !== "pending")
          )
            fail("Already reviewed.", 409);
          if (
            old?.state === "pending" &&
            !["save", "approve", "reject"].includes(action)
          )
            fail("Review this application first.");
          if (action === "current" && kind !== "committees")
            fail("Choose a committee.");
          if (kind === "settings" && action !== "save")
            fail("Save the settings to update them.");
          const data = edit
            ? values(kind, raw, publicForm, old?.university)
            : { ...saved.data };
          const parent = edit ? data.parent || null : old.parent || null;
          if (parent && (await lookup(parent))?.kind !== "committees")
            fail("Select an existing committee.");
          let state = publicForm
            ? kind === "inbox"
              ? "unread"
              : "pending"
            : action === "save"
              ? old?.state === "pending" || old?.state === "rejected"
                ? old.state
                : input.published === false && kind !== "settings"
                  ? "hidden"
                  : "published"
              : {
                  approve: "published",
                  reject: "rejected",
                  read: "read",
                  unread: "unread",
                  publish: "published",
                  current: "published",
                  hide: "hidden",
                }[action];
          if (old?.state === "rejected" && action !== "save")
            fail(
              "Rejected applications cannot be published. Add a new profile instead.",
            );
          const current =
            kind === "committees" &&
            state === "published" &&
            (action === "current" || (edit ? data.current : old.current));
          const key =
            kind === "pages"
              ? "page:" + data.section
              : kind === "committees"
                ? "term:" + data.number
                : ["members", "alumni", "admins"].includes(kind) &&
                    data.email &&
                    state !== "rejected"
                  ? kind + ":" + data.email
                  : null;
          delete data.parent;
          delete data.current;
          const application =
            !!old?.application || (publicForm && kind !== "inbox");
          const note =
            action === "reject"
              ? clean(input.note).slice(0, 1000)
              : old?.note || "";

          if (edit) await photos(kind, old, raw, data, added, removed);
          if (current)
            await records.updateMany(
              { kind: "committees", current: true, _id: { $ne: id } },
              { $set: { current: false, version: uid(), updated: time } },
              opts,
            );
          const record = {
            _id: id,
            kind,
            state,
            parent,
            current: !!current,
            created: old?.created || time,
            updated: time,
            version: next,
            application,
            note,
            data,
          };
          if (key) record.uniqueKey = key;
          if (kind === "admins") {
            data.username = usernameOf(data.username);
            record.hash =
              edit && raw.password
                ? await hashPassword(raw.password)
                : saved?.hash;
            if (!record.hash) fail("Set a password for this administrator.");
          }
          if (old) await records.replaceOne({ _id: id }, record, opts);
          else await records.insertOne(record, opts);
        }
        if (removed.length)
          await media.deleteMany({ _id: { $in: removed } }, opts);
        if (added.length) await media.insertMany(added, opts);
        await db.collection("changes").insertOne(
          {
            id: uid(),
            actor: publicForm ? "Applicant" : user.email,
            action,
            kind,
            target: id,
            at: time,
          },
          opts,
        );
        return { ok: true, id };
      },
      { readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } },
    ),
  );
}
