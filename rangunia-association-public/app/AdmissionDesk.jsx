import { useState, useEffect, useRef, useMemo } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Copy,
  Hospital,
  Landmark,
  Link2,
  Mail,
  MessageCircle,
  MessagesSquare,
  Phone,
  Search,
  UsersRound,
  X,
} from "lucide-react";
import { Avatar, Empty, Filter, Form, Modal } from "./common";
import {
  campusIndex,
  matchCampus,
  matchingPeople,
  searchCampuses,
  topics,
  messageFor,
} from "../lib/admission.js";

const quantity = (n, word) => n + " " + word + (n === 1 ? "" : "s");
const profileLabel = (p) => (p.kind === "members" ? "Student" : "Alumni");
const blankCampus = { text: "", type: "", direct: false };
const blankFilters = { department: "", kind: "", before: "", direct: false };
const roleChoices = [
  { id: "members", title: "Current students" },
  { id: "alumni", title: "Alumni" },
];
const typeChoices = [
  ["", "All"],
  ["university", "Universities"],
  ["medical", "Medical colleges"],
];
const iconFor = (key) =>
  ({ email: Mail, phone: Phone, facebook: MessageCircle })[key] || Link2;
const sessionLabel = (year) => year + "–" + String(year + 1).slice(-2);
function ContactToggle({ checked, onChange, label }) {
  return (
    <label className="helpdesk-check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}
function LoadMore({ limit, total, onClick, label }) {
  if (limit >= total) return null;
  return (
    <div className="helpdesk-load">
      <button className="btn outline" onClick={onClick}>
        Show more {label}
      </button>
      <small>
        Showing {limit} of {total}
      </small>
    </div>
  );
}

function CampusList({ index, filters, setFilters, limit, setLimit, choose }) {
  const search = useRef(null);
  const results = searchCampuses(index, filters);
  const update = (patch) => {
    setFilters({ ...filters, ...patch });
    setLimit(12);
  };
  return (
    <>
      <form
        role="search"
        className="helpdesk-search"
        onSubmit={(e) => {
          e.preventDefault();
          if (results.length === 1) choose(results[0]);
          else if (results.length) {
            const list = e.currentTarget.nextElementSibling;
            list?.querySelector(".helpdesk-campus")?.focus({ preventScroll: true });
            list?.scrollIntoView?.({ block: "start" });
          }
        }}
      >
        <Search size={23} aria-hidden="true" />
        <input
          type="search"
          name="campus"
          ref={search}
          autoComplete="off"
          aria-label="Search universities and medical colleges"
          placeholder="Try SUST, CUET or DMC"
          value={filters.text}
          onChange={(e) => update({ text: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Escape") update({ text: "" });
          }}
        />
        {filters.text && (
          <button
            type="button"
            className="helpdesk-x"
            aria-label="Clear campus search"
            onClick={() => {
              update({ text: "" });
              search.current?.focus();
            }}
          >
            <X size={18} />
          </button>
        )}
        <button
          type="submit"
          className="btn"
          disabled={!results.length}
          aria-label="Find campus"
        >
          <span>Find campus</span>
          <ArrowRight size={20} />
        </button>
      </form>
      <section className="helpdesk-list" aria-label="Choose a campus">
        <div className="helpdesk-heading">
          <h2>Choose your campus</h2>
          <span role="status">{quantity(results.length, "institution")}</span>
        </div>
        <div className="helpdesk-tools">
          <div className="helpdesk-choice" role="group" aria-label="Institution type">
            {typeChoices.map(([k, title]) => (
              <button
                key={k}
                aria-pressed={filters.type === k}
                onClick={() => update({ type: k })}
              >
                {title}
              </button>
            ))}
          </div>
          <ContactToggle
            label="With public contacts only"
            checked={filters.direct}
            onChange={(direct) => update({ direct })}
          />
        </div>
        {!results.length ? (
          <Empty title="No matching campuses" icon={Search}>
            <p>
              Try a name like SUST or CUET, or clear your filters to see every
              institution.
            </p>
            <button
              className="btn outline"
              onClick={() => {
                update(blankCampus);
                search.current?.focus();
              }}
            >
              Clear filters
            </button>
          </Empty>
        ) : (
          <div className="helpdesk-campus-grid">
            {results.slice(0, limit).map((c) => {
              const Icon = c.type === "medical" ? Hospital : Landmark;
              return (
                <button
                  className={"helpdesk-campus " + c.type}
                  key={c.name}
                  onClick={() => choose(c)}
                >
                  <span className="helpdesk-emblem">
                    <Icon size={23} aria-hidden="true" />
                  </span>
                  <span className="helpdesk-tile">
                    <strong>{c.name}</strong>
                    <small>
                      {c.short && <b>{c.short}</b>}
                      {c.reachable > 0 ? (
                        <span className="helpdesk-available">
                          {quantity(c.reachable, "contact")}
                        </span>
                      ) : c.people.length ? (
                        quantity(c.people.length, "profile")
                      ) : (
                        "Ask the team"
                      )}
                    </small>
                  </span>
                  <ChevronRight
                    className="helpdesk-next"
                    size={18}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        )}
        <LoadMore
          limit={limit}
          total={results.length}
          label="campuses"
          onClick={() => setLimit(limit + 12)}
        />
      </section>
    </>
  );
}

function CopyButton({ value, label, focusOnFailure }) {
  const [status, set] = useState("");
  useEffect(() => {
    set("");
  }, [value]);
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => set(""), 3000);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <button
      className="helpdesk-link"
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          set("Copied");
        } catch {
          if (focusOnFailure) {
            focusOnFailure();
            set("Select and copy the text");
          } else set("Copy from the address bar");
        }
      }}
    >
      {status === "Copied" ? <CheckCircle2 size={16} /> : <Copy size={16} />}
      <span aria-live="polite">{status || label}</span>
    </button>
  );
}

function ContactPanel({ person, campus, close }) {
  const { profile: p, links } = person;
  const [topic, setTopic] = useState(0);
  const [bangla, setBangla] = useState(false);
  const [drafts, setDrafts] = useState({});
  const draftKey = topic + "-" + bangla;
  const text = drafts[draftKey] ?? messageFor(campus.name, topic, bangla);
  const edit = useRef(null);
  const emailQuery = new URLSearchParams({
    subject: topics[topic][0] + " · " + campus.name,
    body: text,
  })
    .toString()
    .replaceAll("+", "%20");
  return (
    <Modal title="Contact details" close={close}>
      <div className="helpdesk-person-title">
        <Avatar r={p} />
        <div>
          <small>
            {profileLabel(p)} · {p.session}
          </small>
          <h3>{p.name}</h3>
          <p>
            {p.department} · {campus.name}
          </p>
        </div>
      </div>
      <div className="helpdesk-methods">
        {links.map((link) => {
          const Icon = iconFor(link.key);
          return (
            <a
              key={link.key}
              href={link.href + (link.key === "email" ? "?" + emailQuery : "")}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
            >
              <Icon size={18} />
              <span>
                {link.label}
                {link.text && <small>{link.text}</small>}
              </span>
              <ArrowUpRight size={17} />
            </a>
          );
        })}
      </div>
      <div className="helpdesk-draft">
        <div className="helpdesk-draft-head">
          <h3>Start a conversation</h3>
          <div className="helpdesk-choice" role="group" aria-label="Message language">
            <button aria-pressed={!bangla} onClick={() => setBangla(false)}>
              English
            </button>
            <button
              lang="bn"
              aria-pressed={bangla}
              onClick={() => setBangla(true)}
            >
              বাংলা
            </button>
          </div>
        </div>
        <select
          aria-label="Question topic"
          value={topic}
          onChange={(e) => setTopic(Number(e.target.value))}
        >
          {topics.map(([t], index) => (
            <option value={index} key={t}>
              {t}
            </option>
          ))}
        </select>
        <textarea
          ref={edit}
          aria-label="Message draft"
          rows={4}
          lang={bangla ? "bn" : "en"}
          maxLength={700}
          value={text}
          onChange={(e) => setDrafts({ ...drafts, [draftKey]: e.target.value })}
        />
        <CopyButton
          value={text}
          label="Copy message"
          focusOnFailure={() => {
            edit.current?.focus();
            edit.current?.select();
          }}
        />
        <small>
          Edit the draft and copy it into a chat.{" "}
          {links.some((link) => link.key === "email") &&
            "The email link opens the draft in your mail app. "}
          Nothing is sent automatically.
        </small>
      </div>
    </Modal>
  );
}

function TeamForm({ campus, person, close }) {
  const [sent, setSent] = useState(false),
    [busy, setBusy] = useState(false);
  const name = campus?.name;
  const request = person
    ? "a senior in " + person.profile.department
    : "a student or graduate";
  return (
    <Modal title="Ask the association" close={close} busy={busy}>
      {sent ? (
        <Empty title="Message received" icon={CheckCircle2}>
          <p>The Rangunia team has your question and can reply by email.</p>
          <button className="btn" onClick={close}>
            Done
          </button>
        </Empty>
      ) : (
        <>
          <p className="helpdesk-form-info">
            This goes to the association inbox. Tell the team what you need so
            they can help you find the right person.
          </p>
          <Form
            kind="inbox"
            initial={{
              subject: "Admission help" + (name ? " · " + name : ""),
              message: name
                ? "Could you help me connect with " +
                  request +
                  " at " +
                  name +
                  "?\n\nMy question is "
                : "",
            }}
            setBusy={setBusy}
            done={() => setSent(true)}
            submitLabel="Send to the team"
          />
        </>
      )}
    </Modal>
  );
}

function CampusPeople({ campus, changeCampus, contact, ask }) {
  const [filters, set] = useState(blankFilters);
  const [limit, setLimit] = useState(12);
  const update = (patch) => {
    set({ ...filters, ...patch });
    setLimit(12);
  };
  const departments = [
    ...new Set(campus.people.map((x) => x.profile.department).filter(Boolean)),
  ].sort();
  const start = new Date().getFullYear() + 1;
  const sessions = Array.from({ length: 10 }, (_, i) => ({
    id: String(start - i),
    title: "Before " + sessionLabel(start - i),
  }));
  const results = matchingPeople(campus.people, filters);
  const Icon = campus.type === "medical" ? Hospital : Landmark;
  return (
    <section className="helpdesk-people" aria-label="Campus results">
      <div className="helpdesk-tools">
        <button className="helpdesk-link" onClick={changeCampus}>
          <ArrowLeft size={17} /> Change campus
        </button>
        <CopyButton label="Copy campus link" value={window.location.href} />
      </div>
      <div className="helpdesk-selected">
        <span className="helpdesk-emblem">
          <Icon size={27} aria-hidden="true" />
        </span>
        <div>
          <h2 tabIndex={-1}>{campus.name}</h2>
          <p>
            {quantity(campus.students, "student")} · {campus.alumni} alumni ·{" "}
            {quantity(campus.reachable, "public contact")}
          </p>
        </div>
      </div>
      {!campus.people.length ? (
        <Empty title="No profiles here yet" icon={UsersRound}>
          <p>
            Ask the Rangunia team to help you connect with someone at this
            campus.
          </p>
          <button className="btn" onClick={() => ask()}>
            <MessagesSquare /> Ask the team
          </button>
        </Empty>
      ) : (
        <>
          <div className="helpdesk-filters">
            <Filter
              label="Students & alumni"
              value={filters.kind}
              options={roleChoices}
              onChange={(kind) => update({ kind })}
            />
            <Filter
              label="All departments"
              value={filters.department}
              options={departments}
              onChange={(department) => update({ department })}
            />
            <Filter
              label="All sessions"
              value={filters.before}
              options={sessions}
              onChange={(before) => update({ before })}
            />
            <ContactToggle
              checked={filters.direct}
              onChange={(direct) => update({ direct })}
              label="Public contacts only"
            />
          </div>
          <div className="helpdesk-result">
            <span role="status">{quantity(results.length, "profile")}</span>
            {Object.values(filters).some(Boolean) ? (
              <button className="helpdesk-link" onClick={() => update(blankFilters)}>
                Clear filters
              </button>
            ) : (
              <small>
                To find seniors, select “Before” with your own session.
              </small>
            )}
          </div>
          {!results.length ? (
            <Empty title="No profiles match these filters" icon={Search}>
              <button
                className="btn outline"
                onClick={() => update(blankFilters)}
              >
                Show all profiles
              </button>
            </Empty>
          ) : (
            <div className="helpdesk-cards">
              {results.slice(0, limit).map((person) => {
                const { profile: p, links } = person;
                return (
                  <article className="helpdesk-card" key={p.id}>
                    <div className="helpdesk-card-top">
                      <Avatar r={p} />
                      <span className={"helpdesk-role " + p.kind}>
                        {profileLabel(p)}
                      </span>
                    </div>
                    <h3>{p.name}</h3>
                    <p>{p.department}</p>
                    <small>Session {p.session}</small>
                    <div className="helpdesk-card-end">
                      {links.length ? (
                        <>
                          <div
                            className="helpdesk-summary"
                            aria-label="Public contact methods"
                          >
                            {links.length > 2
                              ? quantity(links.length, "contact option")
                              : links
                                  .map((l) =>
                                    l.key === "phone" ? "Phone" : l.label,
                                  )
                                  .join(" · ")}
                          </div>
                          <button
                            className="btn"
                            aria-label={"Contact " + p.name}
                            onClick={() => contact(person)}
                          >
                            <MessageCircle />
                            Contact
                          </button>
                        </>
                      ) : (
                        <>
                          <small>No public contact</small>
                          <button
                            className="btn outline"
                            aria-label={"Ask the team about " + p.department}
                            onClick={() => ask(person)}
                          >
                            Ask the team
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <LoadMore
            limit={limit}
            total={results.length}
            label="profiles"
            onClick={() => setLimit(limit + 12)}
          />
        </>
      )}
    </section>
  );
}

export default function AdmissionDesk({ header, items, query, paused }) {
  const index = useMemo(() => campusIndex(items), [items]);
  const [selected, setCampus] = useState(
    () => matchCampus(query.get("campus"))?.name,
  );
  const [filters, setFilters] = useState(blankCampus);
  const [limit, setLimit] = useState(12);
  const [dialog, show] = useState(null);
  const campus = index.get(selected);
  const root = useRef(null);
  const navigate = useRef(false);
  useEffect(() => {
    function back() {
      navigate.current = true;
      show(null);
      setCampus(
        matchCampus(new URLSearchParams(window.location.search).get("campus"))
          ?.name,
      );
    }
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    if (!navigate.current) return;
    navigate.current = false;
    root.current?.scrollIntoView?.({ block: "start" });
    const next = root.current?.querySelector(
      campus ? ".helpdesk-selected h2" : ".helpdesk-search input",
    );
    next?.focus({ preventScroll: true });
    if (!campus) next?.select();
  }, [selected]);
  function choose(c) {
    const url = new URL(window.location.href);
    if (c) url.searchParams.set("campus", c.name);
    else {
      url.searchParams.delete("campus");
      setFilters(blankCampus);
      setLimit(12);
    }
    window.history.pushState(null, "", url);
    navigate.current = true;
    setCampus(c?.name);
  }
  const ask = (person) => show({ type: "team", person });
  return (
    <div className="admission" ref={root}>
      <div className="helpdesk-hero">
        <div className="wrap">
          <div className="helpdesk-kicker">
            <MessagesSquare size={17} aria-hidden="true" /> Rangunia student
            support
          </div>
          <h1>{header[0]}</h1>
          {!campus && !paused && <p>{header[1]}</p>}
        </div>
      </div>
      <div className="wrap helpdesk-body">
        {paused ? (
          <Empty
            title="The help desk is temporarily closed"
            icon={MessagesSquare}
          >
            <a className="btn" href="/contact">
              Contact the association
            </a>
          </Empty>
        ) : (
          <>
            {campus ? (
              <CampusPeople
                key={campus.name}
                campus={campus}
                contact={(person) => show({ type: "contact", person })}
                ask={ask}
                changeCampus={() => choose(null)}
              />
            ) : (
              <CampusList
                index={index}
                filters={filters}
                setFilters={setFilters}
                limit={limit}
                setLimit={setLimit}
                choose={choose}
              />
            )}
            {(!campus || campus.people.length > 0) && (
              <aside className="helpdesk-assist">
                <div>
                  <h3>Need an introduction?</h3>
                  <p>
                    Send your question to the Rangunia team. Only contact
                    details shared publicly appear here.
                  </p>
                </div>
                <button className="btn outline" onClick={() => ask()}>
                  <MessagesSquare />
                  Ask the team
                </button>
              </aside>
            )}
          </>
        )}
      </div>
      {dialog?.type === "contact" && (
        <ContactPanel
          campus={campus}
          person={dialog.person}
          close={() => show(null)}
        />
      )}
      {dialog?.type === "team" && (
        <TeamForm
          campus={campus}
          person={dialog.person}
          close={() => show(null)}
        />
      )}
    </div>
  );
}
