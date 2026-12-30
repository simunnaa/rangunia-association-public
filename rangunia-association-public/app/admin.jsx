"use client";
import {
  campusName,
  campusOptions,
  campusMatches,
} from "../lib/institutions.js";
import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Menu,
  X,
  Plus,
  UsersRound,
  UserRoundCheck,
  University,
  BookOpen,
  GalleryHorizontal,
  GraduationCap,
  ClipboardList,
  ShieldCheck,
  Inbox,
  Settings2,
  History,
  Images,
  Handshake,
  Code2,
  ExternalLink,
  CalendarDays,
  Trash2,
  Pencil,
  Check,
  Star,
  RefreshCw,
  UserRound,
  MapPin,
} from "lucide-react";
import {
  labels,
  people,
  schemas,
  single,
  media,
  titleOf,
  readableDate,
} from "../lib/association.js";
import {
  request,
  Modal,
  Form,
  Avatar,
  Empty,
  Filter,
  SearchBox,
  Paginator,
} from "./common";
import { SignIn, Account } from "./account";
const menu = [
  ["dashboard", LayoutDashboard, "Overview"],
  ["member-applications", ClipboardList, "Member applications"],
  ["alumni-applications", UserRoundCheck, "Alumni applications"],
  ["inbox", Inbox],
  ["members", UsersRound],
  ["alumni", GraduationCap],
  ["advisors", BookOpen],
  ["committees", Handshake],
  ["officers", University],
  ["posts", CalendarDays],
  ["gallery", Images],
  ["sponsors", Star],
  ["slides", GalleryHorizontal],
  ["developers", Code2],
  ["pages", Pencil],
  ["settings", Settings2],
  ["admins", ShieldCheck],
  ["history", History, "Activity log"],
  ["profile", UserRound, "My account"],
];
const states = {
  published: "Published",
  pending: "Pending review",
  hidden: "Hidden",
  rejected: "Rejected",
  read: "Read",
  unread: "Unread",
};
function describe(rec, terms) {
  if (rec.kind === "inbox") return rec.name + " · " + rec.email;
  if (people.includes(rec.kind))
    return [
      rec.position,
      rec.university,
      rec.department,
      rec.session,
      "Rangunia",
    ]
      .filter(Boolean)
      .join(" · ");
  return [
    rec.section,
    rec.term,
    rec.type,
    rec.category,
    rec.email,
    rec.location,
    rec.date && readableDate(rec.date),
    terms.find((c) => c.id === rec.parent)?.term,
  ]
    .filter(Boolean)
    .join(" · ");
}
function RecordInfo({ rec, terms }) {
  return (
    <div className="recordinfo">
      {rec.image && (
        <img src={media(rec.image)} alt={titleOf(rec)} className="detailimg" />
      )}
      {rec.portrait && (
        <img
          src={media(rec.portrait)}
          alt="Sponsor representative"
          className="avatar"
        />
      )}
      <dl>
        {people.includes(rec.kind) && (
          <>
            <dt>Hometown</dt>
            <dd>Rangunia Upazila</dd>
          </>
        )}
        {schemas[rec.kind]
          .filter((f) => f.type !== "image" && rec[f.key] !== undefined)
          .map((f) => (
            <React.Fragment key={f.key}>
              <dt>{f.label.replace("my ", "")}</dt>
              <dd className="preserve">
                {f.type === "checkbox" ? (
                  rec[f.key] ? (
                    "Yes"
                  ) : (
                    "No"
                  )
                ) : f.type === "committee" ? (
                  terms.find((c) => c.id === rec.parent)?.term ||
                  "Association-wide"
                ) : f.type === "url" ? (
                  <a target="_blank" href={rec[f.key]} rel="noreferrer">
                    {rec[f.key]}
                  </a>
                ) : (
                  rec[f.key]
                )}
              </dd>
            </React.Fragment>
          ))}
        <dt>Received</dt>
        <dd>{readableDate(rec.created)}</dd>
        <dt>Reference</dt>
        <dd>{rec.id}</dd>
        {rec.note && (
          <>
            <dt>Review note</dt>
            <dd>{rec.note}</dd>
          </>
        )}
      </dl>
    </div>
  );
}
const now = (iso) =>
  new Date(iso).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short",
  });
function Dashboard({ items, open, edit }) {
  const pending = items.filter((r) => r.state === "pending"),
    inbox = items.filter((r) => r.state === "unread"),
    live = items.filter((r) => r.state === "published");
  const current = live.find((r) => r.kind === "committees" && r.current);
  const count = current
    ? live.filter((r) => r.kind === "officers" && r.parent === current.id)
        .length
    : 0;
  return (
    <>
      <div className="metrics">
        {[
          [
            "member-applications",
            "New members",
            pending.filter((r) => r.kind === "members").length,
          ],
          [
            "alumni-applications",
            "New alumni",
            pending.filter((r) => r.kind === "alumni").length,
          ],
          ["inbox", "Unread messages", inbox.length],
          [
            "members",
            "Institutions",
            new Set(
              live
                .filter((r) => people.includes(r.kind))
                .map((r) => campusName(r.university).toLowerCase()),
            ).size,
          ],
        ].map(([slug, label, value]) => (
          <a key={slug} href={"/admin/" + slug}>
            <strong>{value}</strong>
            {label}
          </a>
        ))}
      </div>
      <section className="admincard">
        <h2>Waiting for review</h2>
        {pending.length || inbox.length ? (
          [...pending, ...inbox].slice(0, 7).map((r) => (
            <button className="queue" key={r.id} onClick={() => open(r)}>
              <div>
                <b>{titleOf(r)}</b>
                <small>{describe(r, [])}</small>
              </div>
              <span className="tag">
                {r.kind === "inbox" ? "Message" : labels[r.kind]}
              </span>
            </button>
          ))
        ) : (
          <p>There are no applications or unread messages waiting for you.</p>
        )}
      </section>
      <section className="admincard">
        <h2>Current committee</h2>
        {current ? (
          <p>
            {titleOf(current)} · {current.term} · {count}{" "}
            {count === 1 ? "officer" : "officers"}
          </p>
        ) : (
          <p>Choose the committee representing Rangunia this term.</p>
        )}
        <div className="inline">
          <a className="btn outline" href="/admin/committees">
            Manage committees
          </a>
          <button
            className="btn"
            onClick={() => edit({ kind: "committees", current: true })}
          >
            <Plus />
            New committee
          </button>
        </div>
      </section>
      <section className="admincard">
        <h2>Published on the website</h2>
        <div className="statslist">
          {[
            "members",
            "alumni",
            "advisors",
            "officers",
            "posts",
            "gallery",
            "sponsors",
            "slides",
          ].map((k) => (
            <a key={k} href={"/admin/" + k}>
              {labels[k]} <b>{live.filter((r) => r.kind === k).length}</b>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
export default function Admin({ initial }) {
  const parts = initial.split("/"),
    tab =
      parts[1] === "contact"
        ? "inbox"
        : parts[1] === "events-notices"
          ? "posts"
          : parts[1] === "hero-slides"
            ? "slides"
            : parts[2] && parts[1] === "committees"
              ? "officers"
              : menu.some((m) => m[0] === parts[1])
                ? parts[1]
                : "dashboard";
  const queue = tab.endsWith("-applications"),
    kind = queue ? (tab.startsWith("member") ? "members" : "alumni") : tab;
  const [data, set] = useState(),
    [error, fail] = useState(null),
    [busy, wait] = useState(false),
    [message, tell] = useState(""),
    [modal, show] = useState(),
    [filters, filter] = useState({
      status: queue ? "pending" : "",
      term: parts[2] || "",
    }),
    [page, jump] = useState(1),
    [mobile, open] = useState(false),
    [reason, note] = useState(""),
    [problem, setProblem] = useState("");
  async function load() {
    try {
      fail(null);
      const result = await request(null, true);
      set(result);
      return result;
    } catch (e) {
      fail(e);
    }
  }
  useEffect(() => {
    load();
    const p = new URLSearchParams(location.search);
    if (p.get("term")) filter((f) => ({ ...f, term: p.get("term") }));
  }, []);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => tell(""), 4200);
      return () => clearTimeout(timer);
    }
  }, [message]);
  const done = async (text = "Changes saved") => {
    show(null);
    tell(text);
    await load();
  };
  const edit = (r) => {
    setProblem("");
    show({ mode: "edit", r });
  };
  async function act(r, action) {
    wait(true);
    setProblem("");
    try {
      await request({
        kind: r.kind,
        id: r.id,
        version: r.version,
        action,
        note: reason,
      });
      note("");
      await done(
        {
          approve: "Profile approved and published",
          reject: "Application rejected",
          remove: "Record deleted",
          current: "Current committee updated",
        }[action] || "Changes saved",
      );
    } catch (e) {
      setProblem(e.message);
    } finally {
      wait(false);
    }
  }
  async function details(r) {
    setProblem("");
    if (r.kind === "inbox" && r.state === "unread") {
      try {
        await request({
          kind: r.kind,
          id: r.id,
          version: r.version,
          action: "read",
        });
        const updated = await load();
        r = updated.items.find((x) => x.id === r.id) || r;
      } catch (e) {
        setProblem(e.message);
      }
    }
    show({ mode: "view", r });
  }
  if (error && !data) return <SignIn error={error} refresh={load} />;
  if (!data) return <main className="loading">Opening administration…</main>;
  const { items, config, user, log } = data,
    terms = items
      .filter((r) => r.kind === "committees")
      .sort((a, b) => b.number - a.number);
  const pending = (k) =>
    items.filter(
      (r) => r.kind === k && r.state === (k === "inbox" ? "unread" : "pending"),
    ).length;
  const section = menu.find((m) => m[0] === tab);
  const rows = items.filter(
    (r) =>
      r.kind === kind &&
      (queue ? r.application : !["rejected", "pending"].includes(r.state)),
  );
  const result = rows.filter(
    (r) =>
      (!filters.status || r.state === filters.status) &&
      (!filters.term || r.parent === filters.term) &&
      (!filters.university ||
        campusName(r.university) === filters.university) &&
      (!filters.search ||
        campusMatches(r.university, filters.search) ||
        Object.values(r)
          .join(" ")
          .toLowerCase()
          .includes(filters.search.toLowerCase())),
  );
  const limit = 15,
    currentPage = Math.min(page, Math.max(1, Math.ceil(result.length / limit)));
  const setFilter = (key, value) => {
    jump(1);
    filter({ ...filters, [key]: value });
  };
  const r = modal?.r;
  const changeMode = (mode) => {
    setProblem("");
    note("");
    show({ mode, r });
  };
  const blocked = tab === "admins" && !user.owner;
  const setting = items.find((r) => r.kind === "settings");
  const adding =
    !queue &&
    !["dashboard", "inbox", "profile", "history", "settings"].includes(tab) &&
    !blocked;
  return (
    <main className="admin">
      <div className="adminmobile">
        <button
          className="icon"
          aria-label="Toggle admin menu"
          onClick={() => open(!mobile)}
        >
          {mobile ? <X /> : <Menu />}
        </button>
        <b>Administration</b>
        <a href="/">Website</a>
      </div>
      <aside className={mobile ? "open" : ""}>
        <a className="adminlogo" href="/admin">
          <img src={media(config.image) || "/seal.webp"} alt="" />
          <span className="adminname">{config.name}</span>
        </a>
        <nav>
          {menu
            .filter((m) => m[0] !== "admins" || user.owner)
            .map(([k, Icon, label]) => {
              const n =
                k === "member-applications"
                  ? pending("members")
                  : k === "alumni-applications"
                    ? pending("alumni")
                    : k === "inbox"
                      ? pending("inbox")
                      : 0;
              return (
                <a
                  key={k}
                  className={k === tab ? "selected" : ""}
                  href={"/admin/" + k}
                >
                  <Icon />
                  {label || labels[k]}
                  {n > 0 && <b>{n}</b>}
                </a>
              );
            })}
        </nav>
        <a className="publiclink" href="/">
          <ExternalLink />
          View website
        </a>
      </aside>
      <div className="adminbody">
        <div className="adminhead">
          <div>
            <div className="eyebrow">
              <MapPin />
              Rangunia Upazila
            </div>
            <h1>{section?.[2] || labels[tab]}</h1>
          </div>
          <div className="inline">
            <button
              className="icon"
              title="Refresh"
              aria-label="Refresh dashboard"
              onClick={load}
            >
              <RefreshCw />
            </button>
            {adding && (
              <button
                className="btn"
                onClick={() =>
                  edit({
                    kind,
                    parent:
                      filters.term || terms.find((t) => t.current)?.id || "",
                    order: "0",
                  })
                }
              >
                <Plus />
                Add {single[kind]}
              </button>
            )}
          </div>
        </div>
        {config.maintenance && (
          <p className="info">
            Maintenance mode is active. Visitors see the penalty shootout.{" "}
            <a href="/admin/settings">Site settings</a>
          </p>
        )}
        {error && <p className="error">{error.message}</p>}
        {message && (
          <div className="toast" role="status">
            <Check />
            {message}
          </div>
        )}
        {tab === "dashboard" ? (
          <Dashboard items={items} open={details} edit={edit} />
        ) : tab === "settings" ? (
          <section className="admincard">
            <h2>Association & website</h2>
            <p>
              Manage the homepage, contact details, registrations, Admission
              Help Desk and maintenance. Edit an individual member or alumni
              profile to control their help desk listing and public contact
              details.
            </p>
            <Form
              key={setting?.version || "default"}
              initial={{ ...config, ...setting }}
              kind="settings"
              admin
              done={() => done("Site settings saved")}
            />
          </section>
        ) : tab === "profile" ? (
          <Account user={user} />
        ) : tab === "history" ? (
          <section className="admincard">
            <h2>Recent changes</h2>
            {!log.length && <p>No actions recorded yet.</p>}
            {log.map((entry) => (
              <article className="queue" key={entry.id}>
                <div>
                  <b>
                    {entry.action} · {labels[entry.kind]}
                  </b>
                  <small>
                    {entry.actor} · {entry.target}
                  </small>
                </div>
                <small>{now(entry.at)}</small>
              </article>
            ))}
          </section>
        ) : blocked ? (
          <p>Only the owner can manage administrators.</p>
        ) : (
          <>
            {tab === "admins" && (
              <p className="info">
                The owner keeps access. Added administrators can review
                applications, see private contact information and manage all
                website content. Set a password when adding an administrator.
                Leave it blank when editing to keep the current password.
                Unpublishing an account disables access.
              </p>
            )}
            {kind === "officers" && terms.length === 0 && (
              <p className="info">
                <a href="/admin/committees">Create a committee</a> before adding
                its officers.
              </p>
            )}
            {kind === "pages" && (
              <p className="info">
                Choose a page and write its heading and introduction. Unpublish
                a change to restore the original Rangunia text.
              </p>
            )}
            {kind === "slides" && (
              <p className="info">
                Published slides replace the built-in photographs. To keep both,
                turn on hometown photos in{" "}
                <a href="/admin/settings">Site settings</a>.
              </p>
            )}
            {kind === "posts" && (
              <p className="info">
                Automatic membership and alumni notices can be switched off in{" "}
                <a href="/admin/settings">Site settings</a>.
              </p>
            )}
            <section className="admincard">
              <div className="toolbar">
                <SearchBox
                  placeholder="Search records"
                  value={filters.search || ""}
                  onChange={(v) => setFilter("search", v)}
                />
                <Filter
                  label="All statuses"
                  options={(queue
                    ? ["pending", "published", "rejected", "hidden"]
                    : tab === "inbox"
                      ? ["read", "unread"]
                      : ["published", "hidden"]
                  ).map((k) => ({ id: k, title: states[k] }))}
                  value={filters.status}
                  onChange={(v) => setFilter("status", v)}
                />
                {people.includes(kind) && (
                  <Filter
                    label="All institutions"
                    options={campusOptions(rows)}
                    value={filters.university}
                    onChange={(v) => setFilter("university", v)}
                  />
                )}
                {["officers", "posts", "gallery"].includes(kind) && (
                  <Filter
                    label="All committees"
                    value={filters.term}
                    options={terms.map((t) => ({
                      id: t.id,
                      title: titleOf(t) + " · " + t.term,
                    }))}
                    onChange={(v) => setFilter("term", v)}
                  />
                )}
              </div>
              {!result.length ? (
                <Empty
                  title={
                    queue && filters.status === "pending"
                      ? "No applications awaiting review"
                      : "No records here yet"
                  }
                >
                  <p>
                    {adding
                      ? "Use the add button to create a record."
                      : "New submissions from Rangunia will appear here."}
                  </p>
                </Empty>
              ) : (
                <div className="adminrows">
                  {result
                    .slice((currentPage - 1) * limit, currentPage * limit)
                    .map((row) => (
                      <article key={row.id}>
                        <button onClick={() => details(row)} className="record">
                          {(row.image || people.includes(kind)) && (
                            <Avatar r={row} />
                          )}
                          <div>
                            <b>{titleOf(row)}</b>
                            <small>{describe(row, terms)}</small>
                            {queue && (
                              <small>
                                {row.email} · {readableDate(row.created)}
                              </small>
                            )}
                          </div>
                        </button>
                        <span className={"status " + row.state}>
                          {row.current ? "Current" : states[row.state]}
                        </span>
                        <div className="inline">
                          {row.kind === "committees" && (
                            <a
                              className="more"
                              href={"/admin/officers?term=" + row.id}
                            >
                              Officers (
                              {
                                items.filter(
                                  (i) =>
                                    i.kind === "officers" &&
                                    i.parent === row.id,
                                ).length
                              }
                              )
                            </a>
                          )}
                          <button
                            className="textbutton"
                            onClick={() => details(row)}
                          >
                            {row.state === "pending" ? "Review" : "Open"}
                          </button>
                          {kind !== "inbox" && (
                            <button
                              title="Edit"
                              className="icon"
                              aria-label={"Edit " + titleOf(row)}
                              onClick={() => edit(row)}
                            >
                              <Pencil />
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                </div>
              )}
              <Paginator
                total={result.length}
                limit={limit}
                page={currentPage}
                setPage={jump}
              />
            </section>
          </>
        )}
      </div>
      {r && (
        <Modal
          wide={modal.mode === "edit"}
          title={
            modal.mode === "edit"
              ? (r.id ? "Edit " : "Add ") + single[r.kind]
              : modal.mode === "remove"
                ? "Delete this record?"
                : modal.mode === "reject"
                  ? "Reject application?"
                  : titleOf(r)
          }
          busy={busy}
          close={() => show(null)}
        >
          {modal.mode === "edit" ? (
            <>
              {r.kind === "officers" && (
                <label className="field copyfield">
                  Copy an existing profile
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const src = items.find((x) => x.id === e.target.value);
                      if (src) {
                        const copy = { ...r };
                        for (const key of [
                          "name",
                          "university",
                          "session",
                          "department",
                          "email",
                          "phone",
                          "showPhone",
                          "showEmail",
                          "facebook",
                          "linkedin",
                          "social",
                        ])
                          copy[key] = src[key] ?? "";
                        show({ mode: "edit", r: copy, from: src.id });
                      }
                    }}
                  >
                    <option value="">Enter details manually</option>
                    {items
                      .filter(
                        (x) =>
                          ["members", "alumni"].includes(x.kind) &&
                          x.state === "published",
                      )
                      .map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.name} · {x.university}
                        </option>
                      ))}
                  </select>
                </label>
              )}
              {r.kind === "admins" && (
                <p>
                  Only add someone you trust with private applications and the
                  entire website.
                </p>
              )}
              <Form
                key={modal.from || r.id || r.kind}
                admin
                kind={r.kind}
                initial={r}
                committees={terms}
                done={() => done()}
                setBusy={wait}
                cancel={() => show(null)}
              />
            </>
          ) : modal.mode === "remove" || modal.mode === "reject" ? (
            <>
              <p>
                {modal.mode === "remove"
                  ? "This permanently deletes the record and its photos."
                  : "This application will remain private in the rejected queue."}{" "}
                <b>{titleOf(r)}</b>
              </p>
              {modal.mode === "reject" && (
                <label className="field">
                  Private review note
                  <textarea
                    value={reason}
                    onChange={(e) => note(e.target.value)}
                  />
                </label>
              )}
              <div className="actions">
                <button
                  className="btn outline"
                  onClick={() => changeMode("view")}
                >
                  Cancel
                </button>
                <button
                  className="btn danger"
                  disabled={busy}
                  onClick={() => act(r, modal.mode)}
                >
                  {modal.mode === "remove"
                    ? "Delete permanently"
                    : "Reject application"}
                </button>
              </div>
            </>
          ) : (
            <>
              <span className={"status " + r.state}>{states[r.state]}</span>
              <RecordInfo rec={r} terms={terms} />
              <fieldset className="recordactions" disabled={busy}>
                {r.state === "pending" ? (
                  <>
                    <button className="btn" onClick={() => act(r, "approve")}>
                      Approve & publish
                    </button>
                    <button
                      className="btn outline"
                      onClick={() => changeMode("reject")}
                    >
                      Reject
                    </button>
                  </>
                ) : r.kind === "inbox" ? (
                  <>
                    <a
                      className="btn"
                      href={
                        "mailto:" +
                        r.email +
                        "?subject=" +
                        encodeURIComponent("Re: " + r.subject)
                      }
                    >
                      Reply by email
                    </a>
                    <button
                      className="btn outline"
                      onClick={() => act(r, "unread")}
                    >
                      Mark unread
                    </button>
                  </>
                ) : (
                  r.state !== "rejected" && (
                    <>
                      <button
                        className="btn outline"
                        onClick={() =>
                          act(r, r.state === "published" ? "hide" : "publish")
                        }
                      >
                        {r.kind === "admins"
                          ? r.state === "published"
                            ? "Disable access"
                            : "Enable access"
                          : r.state === "published"
                            ? "Unpublish"
                            : "Publish"}
                      </button>
                      {r.kind === "committees" && !r.current && (
                        <button
                          className="btn"
                          onClick={() => act(r, "current")}
                        >
                          Make current
                        </button>
                      )}
                    </>
                  )
                )}
                {r.kind !== "inbox" && (
                  <button className="btn outline" onClick={() => edit(r)}>
                    Edit
                  </button>
                )}
                <button
                  className="btn danger"
                  onClick={() => changeMode("remove")}
                >
                  <Trash2 />
                  Delete
                </button>
              </fieldset>
            </>
          )}
          {problem && (
            <p role="alert" className="error">
              {problem}
            </p>
          )}
        </Modal>
      )}
    </main>
  );
}
