"use client";
import {
  campusName,
  campusOptions,
  campusMatches,
} from "../lib/institutions.js";
import { useEffect, useState, useRef, lazy, Suspense } from "react";
import {
  MapPin,
  UsersRound,
  Menu,
  X,
  Camera,
  Pause,
  Play,
  ChevronLeft,
  ChevronRight,
  UserRoundPlus,
  GraduationCap,
  BookOpen,
  Handshake,
  ShieldCheck,
  CalendarDays,
  Images,
  Mail,
  Info,
  Megaphone,
  University,
  CheckCircle2,
  LoaderCircle,
  MessagesSquare,
  ArrowRight,
} from "lucide-react";
import {
  defaults,
  name,
  pageLabels,
  eventMatches,
  media,
  registrationPosts,
  titleOf,
  readableDate,
  people,
  labels,
} from "../lib/association.js";
import {
  request,
  Modal,
  Form,
  Application,
  Avatar,
  ContactLinks,
  Details,
  Empty,
  SearchBox,
  Filter,
  Paginator,
} from "./common";
import AdmissionDesk from "./AdmissionDesk";
const Admin = lazy(() => import("./admin"));
const community = [
  ["members", "Members", UsersRound, "Find a fellow student"],
  ["executive-committee", "Executive Committee", Handshake, "Meet the team"],
  ["advisors", "Advisors", BookOpen, "Meet our mentors"],
  ["alumni", "Alumni", GraduationCap, "Connect with graduates"],
];
const headings = {
  "admission-help": [
    "Admission Help Desk",
    "Preparing for admission or just enrolled? Choose your campus to find students and alumni from Rangunia who can share their experience.",
  ],
  about: [
    "About the Association",
    "A shared hometown connects us across campuses.",
  ],
  members: [
    "Students of Rangunia",
    "Find students from Rangunia by institution, department or academic session.",
  ],
  alumni: [
    "Rangunia Alumni",
    "Connect with graduates from Rangunia across campuses and professions.",
  ],
  advisors: [
    "Advisors from Rangunia",
    "Meet the mentors from our hometown who guide students across public universities and government medical colleges.",
  ],
  "executive-committee": [
    "Executive Committee",
    "Meet the students who represent our hometown on campuses across Bangladesh.",
  ],
  "events-notices": [
    "Events & Notices",
    "Follow announcements, gatherings and activities for the Rangunia community.",
  ],
  gallery: [
    "Rangunia in Pictures",
    "Moments from our campuses and gatherings back home in Rangunia.",
  ],
  contact: [
    "Contact Us",
    "Send the Rangunia team a question, a profile correction or an idea for a gathering.",
  ],
  privacy: [
    "Privacy Notice",
    "How the association handles applications, public profiles and messages.",
  ],
  developer: [
    "Developer Connect",
    "Meet the team behind Rangunia’s student network.",
  ],
  admin: ["Administration", ""],
};
const paths = { "executive-committee": "officers", developer: "developers" };
const sortDate = (a, b) =>
  Number(!!b.important) - Number(!!a.important) ||
  (b.date || "").localeCompare(a.date || "");
const uniq = (arr, k) =>
  [...new Set(arr.map((r) => r[k]).filter(Boolean))].sort();
const joinLabels = { members: "Become a Member", alumni: "Join as Alumni" };
function Logo({ config }) {
  return (
    <a className="logo" href="/" aria-label={config.name + " home"}>
      <img src={media(config.image) || "/seal.webp"} alt="" />
      <span className="brandname">
        {config.name === name ? (
          <>
            <span>Public University</span> <span>Student Association</span>{" "}
            <span>of Rangunia</span>
          </>
        ) : (
          config.name
        )}
      </span>
    </a>
  );
}
function Header({ page, config, apply }) {
  const [open, toggle] = useState(false);
  const ref = useRef();
  useEffect(() => {
    function outside(e) {
      if (!ref.current?.contains(e.target)) {
        toggle(false);
      }
    }
    function esc(e) {
      if (e.key === "Escape") {
        toggle(false);
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, []);
  const link = (path, label) => (
    <a
      key={path}
      className={page === path ? "active" : ""}
      href={"/" + path}
      aria-current={page === path ? "page" : undefined}
    >
      {label}
    </a>
  );
  return (
    <header className="mainheader" ref={ref}>
      <div className="wrap navwrap">
        <Logo config={config} />
        <nav
          aria-label="Primary"
          id="mainmenu"
          className={open ? "expanded" : ""}
        >
          {link("", "Home")}
          {link("about", "About")}
          {link("advisors", "Advisors")}
          {link("executive-committee", "Executive Committee")}
          {link("members", "Members")}
          {link("alumni", "Alumni")}
          {!config.pauseAdmissionHelp &&
            link("admission-help", "Admission Help")}
          {link("events-notices", "Events & Notices")}
          {link("gallery", "Gallery")}
          {link("contact", "Contact")}
        </nav>
        <div className="navbuttons">
          {config.membersOpen || config.alumniOpen ? (
            <button
              className="btn join"
              onClick={() => {
                toggle(false);

                apply(config.membersOpen ? "members" : "alumni");
              }}
            >
              <UserRoundPlus /> {config.membersOpen ? "Join Us" : "Join Alumni"}
            </button>
          ) : (
            <a className="btn join" href="/members">
              <UsersRound />
              Members
            </a>
          )}
          <button
            className="hamburger icon"
            aria-expanded={open}
            aria-controls="mainmenu"
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Footer({ config, admin }) {
  return (
    <footer className="sitefooter">
      <div className="wrap">
        <div className="footgrid">
          <div>
            <Logo config={config} />

            <div className="inline">
              <MapPin />
              {config.location}
            </div>
          </div>
          <div>
            <h3>Directories</h3>
            {community.map(([key, label]) => (
              <a key={key} href={"/" + key}>
                {label}
              </a>
            ))}
          </div>
          <div>
            <h3>Association</h3>
            <a href="/about">About Us</a>
            <a href="/events-notices">Events & Notices</a>
            <a href="/gallery">Photo Gallery</a>
            <a href="/contact">Contact</a>
          </div>
          <div>
            <h3>Connect</h3>
            <ContactLinks r={config} />
            {!config.pauseAdmissionHelp && (
              <a href="/admission-help">Admission Help Desk</a>
            )}
            <a href="/developer">Developer Connect</a>
            <a href="/photo-credits.html">Photo credits</a>
            <a href="/penalty-shootout.html">Penalty Shootout</a>
            <a href="/admin">
              <ShieldCheck />
              {admin ? "Admin dashboard" : "Admin access"}
            </a>
          </div>
        </div>
        <div className="credit">
          <span>
            © {new Date().getFullYear()} {config.name}
          </span>
          <a href="/privacy">Privacy Notice</a>
        </div>
      </div>
    </footer>
  );
}
function Stepper({ index, total, move, label }) {
  if (total < 2) return null;
  return (
    <div className="stepper">
      <button
        className="icon"
        aria-label={"Previous " + label}
        onClick={() => move((index - 1 + total) % total)}
      >
        <ChevronLeft />
      </button>
      <button
        className="icon"
        aria-label={"Next " + label}
        onClick={() => move((index + 1) % total)}
      >
        <ChevronRight />
      </button>
    </div>
  );
}
const localPhotos = [
  {
    id: "gumai",
    url: "/gumai-beel.webp",
    title: "Gumai Beel",
    alt: "Green fields and distant hills at Gumai Beel in Rangunia",
  },
  {
    id: "river",
    url: "/karnaphuli.webp",
    title: "Karnaphuli River",
    alt: "Wooded banks of the Karnaphuli River near Rangunia",
  },
];
function Hero({ config, slides }) {
  const photos = slides.length
    ? config.includeLocalPhotos
      ? [...slides, ...localPhotos]
      : slides
    : localPhotos;
  const [index, move] = useState(0),
    [paused, pause] = useState(false);
  const current = index % photos.length,
    image = photos[current];
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) pause(true);
  }, []);
  useEffect(() => {
    if (paused || photos.length < 2) return;
    const timer = setTimeout(() => move((current + 1) % photos.length), 10000);
    return () => clearTimeout(timer);
  }, [current, photos.length, paused]);
  function select(i) {
    pause(true);
    move(i);
  }
  return (
    <section className="hero" aria-label="Rangunia photographs">
      <div className="scene">
        {photos.map((item, i) =>
          i === current || i === (current + 1) % photos.length ? (
            <img
              key={item.id}
              className={
                (i === current ? "show " : "") + (item.url ? item.id : "custom")
              }
              alt={item.alt || item.title}
              aria-hidden={i !== current}
              src={item.url || media(item.image)}
              fetchPriority={i === current ? "high" : "low"}
            />
          ) : null,
        )}
      </div>
      <div className="wrap herowrap">
        <div className="herocopy">
          <div className="eyebrow">
            <MapPin />
            {config.location}
          </div>
          <h1>
            {config.name === name ? (
              <>
                Public University
                <br />
                Student Association
                <br />
                of <em>Rangunia</em>
              </>
            ) : (
              config.name
            )}
          </h1>
          <p>{config.intro}</p>
          <div className="heroactions">
            <a href="/members" className="btn">
              <UsersRound />
              Member Directory
            </a>
            <a className="btn outline" href="/about">
              <Info />
              About Us
            </a>
          </div>
        </div>
      </div>

      <div className="slidebuttons">
        {image.url ? (
          <a href="/photo-credits.html" title="View photo credits">
            <Camera size={17} />
            {image.title}
          </a>
        ) : (
          <span>
            {[image.title, image.location].filter(Boolean).join(" · ")}
          </span>
        )}
        {photos.length > 1 && (
          <div className="photocontrol">
            <button
              className="icon"
              type="button"
              aria-label="Previous photo"
              onClick={() =>
                select((current + photos.length - 1) % photos.length)
              }
            >
              <ChevronLeft />
            </button>
            <button
              className="icon"
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => pause(!paused)}
            >
              {paused ? <Play /> : <Pause />}
            </button>
            <button
              className="icon"
              aria-label="Next photo"
              onClick={() => select((current + 1) % photos.length)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
function Notices({ notices, view }) {
  const [i, set] = useState(0),
    r = notices[i] || notices[0];
  if (!r) return null;
  return (
    <section className="wrap notice" aria-label="Latest notices">
      <div className="noticelabel">
        <span className="horn">
          <Megaphone />
        </span>
        Latest Notice
      </div>
      <button className="noticecopy" onClick={() => view(r)}>
        {r.date && <time>{readableDate(r.date)}</time>}
        <span>{r.title}</span>
      </button>
      <div className="noticeactions">
        <Stepper index={i} move={set} total={notices.length} label="notice" />
        <a href="/events-notices?type=Notice">All Notices</a>
      </div>
    </section>
  );
}
function PeopleGrid({ items, view }) {
  return (
    <div className="peoplegrid">
      {items.map((r) => (
        <button className="person" key={r.id} onClick={() => view(r)}>
          <Avatar r={r} />
          <div className="role">{r.position || r.profession || "Rangunia"}</div>
          <h3>{r.name}</h3>
          <p>
            <University />
            {r.university}
          </p>
          <p>
            <BookOpen />
            {r.department} · {r.session}
          </p>
          {(r.position || r.profession) && (
            <p>
              <MapPin />
              Rangunia
            </p>
          )}
          <span className="profilelink">View profile</span>
        </button>
      ))}
    </div>
  );
}
function PostList({ items, view }) {
  return (
    <div className="postlist">
      {items.map((r) => (
        <button className="post" key={r.id} onClick={() => view(r)}>
          {r.image ? (
            <img src={media(r.image)} alt="" />
          ) : (
            <div className="posticon">
              {r.type === "Event" ? (
                <CalendarDays />
              ) : r.type === "Notice" ? (
                <Megaphone />
              ) : (
                <Handshake />
              )}
            </div>
          )}
          <div className="postbody">
            <div className="inline">
              <span className="tag">{r.type}</span>
              {r.important && <b>Important</b>}
              {r.date && <time>{readableDate(r.date)}</time>}
              {r.time && <span>{r.time}</span>}
              {r.location && (
                <span>
                  <MapPin />
                  {r.location}
                </span>
              )}
            </div>
            <h3>{r.title}</h3>
            <p>{r.description}</p>
          </div>
          <span className="profilelink">View details</span>
        </button>
      ))}
    </div>
  );
}
function GalleryGrid({ items, view }) {
  return (
    <div className="gallerygrid">
      {items.map((r) => (
        <button key={r.id} onClick={() => view(r)}>
          <img loading="lazy" src={media(r.image)} alt={r.title} />
          <span>{r.title}</span>
          <small>
            {r.category} · {readableDate(r.date)}
          </small>
        </button>
      ))}
    </div>
  );
}
function Section({ title, path, children }) {
  return (
    <section className="homeblock">
      <div className="sectiontop">
        <h2>{title}</h2>
        {path && <a href={path}>View all</a>}
      </div>
      {children}
    </section>
  );
}
function HometownTotals({ rows }) {
  const students = rows("members"),
    alumni = rows("alumni");
  const campuses = new Set(
    [...students, ...alumni, ...rows("advisors"), ...rows("officers")].map(
      (r) => campusName(r.university).toLowerCase(),
    ),
  );
  const totals = [
    [students.length, "Members", "members"],
    [campuses.size, "Institutions", "members"],
    [alumni.length, "Alumni", "alumni"],
    [rows("committees").length, "Committees", "executive-committee"],
    [
      rows("posts").filter((r) => r.type === "Activity").length,
      "Activities",
      "events-notices?type=Activity",
    ],
  ];
  if (!totals.some(([total]) => total)) return null;
  return (
    <section className="homecounts" aria-label="Rangunia association totals">
      {totals.map(([total, label, link]) => (
        <a key={label} href={"/" + link}>
          <strong>{total.toLocaleString("en-BD")}</strong>
          {label}
        </a>
      ))}
    </section>
  );
}
function Home({ config, rows, posts, view, apply, committees }) {
  const current = committees.find((c) => c.current),
    officers = rows("officers").filter((r) => r.parent === current?.id);
  const featured = posts
    .filter((p) => p.type !== "Notice" || p.featured)
    .sort((a, b) => +!!b.featured - +!!a.featured);
  const sponsors = rows("sponsors");
  return (
    <>
      <Hero config={config} slides={rows("slides")} />
      <Notices notices={posts.filter((r) => r.type === "Notice")} view={view} />
      <div className="wrap homecontent">
        <section className="community">
          <h2>People of Rangunia</h2>
          <div className="quick">
            {community.map(([path, text, Icon, subtitle]) => (
              <a key={path} href={"/" + path}>
                <span>
                  <Icon />
                </span>
                <div>
                  <h3>{text}</h3>
                  <p>{subtitle}</p>
                </div>
              </a>
            ))}
          </div>
        </section>
        {!config.pauseAdmissionHelp && (
          <a className="desk-invite" href="/admission-help">
            <span className="desk-invite-icon">
              <MessagesSquare aria-hidden="true" />
            </span>
            <div>
              <h3>Admission Help Desk</h3>
              <p>
                Applying or just enrolled? Connect with a senior from Rangunia
                at your campus.
              </p>
            </div>
            <span className="desk-go">
              Find a senior <ArrowRight size={18} aria-hidden="true" />
            </span>
          </a>
        )}
        {!!featured.length && (
          <Section title="Events & Activities" path="/events-notices">
            <PostList items={featured.slice(0, 3)} view={view} />
          </Section>
        )}
        <section className="hometown">
          <div className="homemark">
            <img
              src={media(config.image) || "/seal.webp"}
              alt={config.name + " emblem"}
            />
          </div>
          <div>
            <div className="eyebrow">About Us</div>
            <h2>One hometown, many campuses</h2>
            <p>{config.about}</p>
            <a href="/about" className="more">
              More about us
            </a>
          </div>
        </section>
        {!!current && (
          <Section
            title={titleOf(current) + " · " + current.term}
            path="/executive-committee"
          >
            {officers.length ? (
              <PeopleGrid items={officers.slice(0, 4)} view={view} />
            ) : (
              <p>{current.description}</p>
            )}
          </Section>
        )}
        {!!rows("advisors").length && (
          <Section title="Our Advisors" path="/advisors">
            <PeopleGrid items={rows("advisors").slice(0, 4)} view={view} />
          </Section>
        )}
        <HometownTotals rows={rows} />
        {!!rows("gallery").length && (
          <Section title="Photo Gallery" path="/gallery">
            <GalleryGrid
              items={rows("gallery").sort(sortDate).slice(0, 3)}
              view={view}
            />
          </Section>
        )}
        {!!sponsors.length && (
          <Section title="Our Sponsors">
            <div className="sponsors">
              {sponsors.map((r) => (
                <article key={r.id}>
                  {r.image && (
                    <img className="square" src={media(r.image)} alt={r.name} />
                  )}
                  <div>
                    <small>{r.category}</small>
                    <h3>{r.name}</h3>
                    {r.portrait && (
                      <img className="avatar" src={media(r.portrait)} alt="" />
                    )}
                    <p>
                      {[r.representative, r.position]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <ContactLinks r={r} />
                  </div>
                </article>
              ))}
            </div>
          </Section>
        )}
        <section className="invite">
          <div>
            <h2>From Rangunia?</h2>
            <p>Find a campus connection or help a student from home.</p>
          </div>
          <div className="inline">
            {config.alumniOpen && (
              <button className="btn outline" onClick={() => apply("alumni")}>
                <GraduationCap />
                Join as Alumni
              </button>
            )}
            <a href="/contact" className="btn">
              <Mail />
              Contact Us
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
function Directory({ kind, rows, config, committees, view, apply, query }) {
  const [filters, set] = useState({}),
    [page, jump] = useState(1),
    [term, select] = useState(
      query.get("committee") ||
        query.get("committeeId") ||
        query.get("id") ||
        "",
    );
  const current =
    committees.find((c) => c.id === term || c.number === term) ||
    committees.find((c) => c.current) ||
    committees[0];
  const officers = kind === "officers",
    list = rows(kind).filter((r) => !officers || r.parent === current?.id);
  const items = list.filter((r) =>
    Object.entries(filters).every(
      ([k, v]) =>
        !v ||
        (k === "search"
          ? [
              r.name,
              r.university,
              r.session,
              r.department,
              r.profession,
              r.position,
              r.organization,
              r.city,
              r.college,
            ]
              .join(" ")
              .toLowerCase()
              .includes(v.trim().toLowerCase()) ||
            campusMatches(r.university, v)
          : k === "university"
            ? campusName(r.university) === v
            : r[k] === v),
    ),
  );
  const change = (k, v) => {
    jump(1);
    set({ ...filters, [k]: v });
  };
  const enabled = !!config[kind + "Open"];
  const keys = [
    "university",
    "department",
    "session",
    ...(kind === "alumni" ? ["profession", "country"] : []),
  ];
  return (
    <>
      {officers && (
        <div className="committee">
          {current ? (
            <>
              <div>
                <div className="eyebrow">
                  {current.current ? "Current committee" : "Committee archive"}
                </div>
                <h2>
                  {titleOf(current)} · {current.term}
                </h2>
                <p>
                  {[current.start, current.end]
                    .filter(Boolean)
                    .map((d) => readableDate(d))
                    .join(" – ")}
                </p>
                {current.description && (
                  <p className="preserve">{current.description}</p>
                )}
                <div className="inline">
                  <a href={"/events-notices?committee=" + current.id}>
                    Term updates
                  </a>
                  <a href={"/gallery?committee=" + current.id}>
                    Term photographs
                  </a>
                </div>
              </div>
              <label className="field">
                Committee history
                <select
                  value={current.id}
                  onChange={(e) => {
                    select(e.target.value);
                    set({});
                    jump(1);
                    window.history.replaceState(
                      null,
                      "",
                      "?committee=" + e.target.value,
                    );
                  }}
                >
                  {committees.map((c) => (
                    <option key={c.id} value={c.id}>
                      {titleOf(c)} · {c.term}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : null}
        </div>
      )}
      {kind !== "developers" && (
        <div className="toolbar">
          <SearchBox
            placeholder="Search by name or campus"
            value={filters.search || ""}
            onChange={(v) => change("search", v)}
          />
          {keys.map((k) => (
            <Filter
              key={k}
              label={
                "All " +
                {
                  university: "institutions",
                  department: "departments",
                  session: "sessions",
                  profession: "professions",
                  country: "countries",
                }[k]
              }
              options={k === "university" ? campusOptions(list) : uniq(list, k)}
              value={filters[k]}
              onChange={(v) => change(k, v)}
            />
          ))}
        </div>
      )}
      <div className="resultrow">
        <span className="inline">
          <MapPin />
          Rangunia Upazila · {items.length}{" "}
          {items.length === 1 ? "profile" : "profiles"}
        </span>
        {Object.values(filters).some(Boolean) && (
          <button
            className="textbutton"
            onClick={() => {
              set({});
              jump(1);
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      {items.length ? (
        <>
          <PeopleGrid
            items={items.slice((page - 1) * 12, page * 12)}
            view={view}
          />
          <Paginator
            page={page}
            setPage={(p) => {
              jump(p);
              window.scrollTo(0, 0);
            }}
            total={items.length}
          />
        </>
      ) : (
        <Empty
          icon={UsersRound}
          title={
            list.length
              ? "No matching profiles"
              : {
                  members: "Join the Rangunia student directory",
                  alumni: "Help a student from your hometown",
                  advisors: "Advisor profiles are coming soon",
                  officers: "No committee members published yet",
                  developers: "Get in touch with the website team",
                }[kind]
          }
        >
          <p>
            {list.length
              ? "Try a different name, department or institution."
              : enabled
                ? "Submit your profile for review to help others from Rangunia find you."
                : kind === "developers"
                  ? "Send feedback or report a problem through the association’s contact inbox."
                  : "Have a question for the association? Reach out to the Rangunia team."}
          </p>
          {!list.length &&
            (enabled ? (
              <button className="btn" onClick={() => apply(kind)}>
                {joinLabels[kind]}
              </button>
            ) : (
              <a href="/contact" className="btn">
                Contact Us
              </a>
            ))}
        </Empty>
      )}
    </>
  );
}
function Updates({ gallery, rows, posts, query, view, committees }) {
  const initialTerm = query.get("committee") || query.get("committeeId") || "";
  const [q, set] = useState({
      parent:
        committees.find((c) => c.number === initialTerm || c.id === initialTerm)
          ?.id || "",
      type: query.get("type") || "",
    }),
    [page, jump] = useState(1);
  const list = gallery ? rows("gallery").sort(sortDate) : posts;
  const items = list.filter(
    (r) =>
      (gallery || eventMatches(r, q.type)) &&
      (!q.parent || r.parent === q.parent) &&
      (!q.category || r.category === q.category) &&
      (!q.search ||
        [r.title, r.description, r.location]
          .join(" ")
          .toLowerCase()
          .includes(q.search.toLowerCase())),
  );
  if (q.type === "Upcoming") items.sort((a, b) => a.date.localeCompare(b.date));
  const change = (k, v) => {
    set({ ...q, [k]: v });
    jump(1);
  };
  return (
    <>
      {!gallery && (
        <div className="tabs">
          {["", "Upcoming", "Past", "Notice", "Activity"].map((k, i) => (
            <button
              key={k}
              aria-pressed={(q.type || "") === k}
              className={(q.type || "") === k ? "chosen" : ""}
              onClick={() => change("type", k)}
            >
              {
                [
                  "All updates",
                  "Upcoming",
                  "Past events",
                  "Notices",
                  "Activities",
                ][i]
              }
            </button>
          ))}
        </div>
      )}
      <div className="toolbar">
        <SearchBox
          placeholder={gallery ? "Search the gallery" : "Search updates"}
          value={q.search || ""}
          onChange={(v) => change("search", v)}
        />
        <Filter
          label="All categories"
          value={q.category}
          onChange={(v) => change("category", v)}
          options={uniq(list, "category")}
        />
        <Filter
          label="All committees"
          value={q.parent}
          onChange={(v) => change("parent", v)}
          options={committees.map((c) => ({
            id: c.id,
            title: titleOf(c) + " · " + c.term,
          }))}
        />
        {Object.values(q).some(Boolean) && (
          <button
            className="textbutton"
            onClick={() => {
              set({});
              jump(1);
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      {items.length ? (
        gallery ? (
          <GalleryGrid
            items={items.slice((page - 1) * 12, page * 12)}
            view={(r) => view(r, items)}
          />
        ) : (
          <PostList
            items={items.slice((page - 1) * 12, page * 12)}
            view={view}
          />
        )
      ) : (
        <Empty
          title={
            Object.values(q).some(Boolean)
              ? "No matching results"
              : gallery
                ? "No photos published yet"
                : "No updates yet"
          }
          icon={gallery ? Images : CalendarDays}
        >
          <p>
            {gallery
              ? "Have photographs from a Rangunia gathering? Contact the team to contribute."
              : "Check back for news from Rangunia and our campuses."}
          </p>
          <a href="/contact">Contact Us</a>
        </Empty>
      )}
      <Paginator
        total={items.length}
        page={page}
        setPage={(p) => {
          jump(p);
          window.scrollTo(0, 0);
        }}
      />
    </>
  );
}

function Information({ page, config, apply }) {
  const [receipt, sent] = useState(null);
  if (page === "contact")
    return (
      <div className="contactlayout">
        <section>
          <h2>Talk to our team</h2>
          <p>
            For a directory correction, include your institution and academic
            session so we can find the right profile.
          </p>
          <p className="inline">
            <MapPin />
            {config.location}
          </p>
          <ContactLinks r={config} />
        </section>
        <section className="contactbox">
          {receipt ? (
            <Empty icon={CheckCircle2} title="Message received">
              <p>Your message is in the association’s inbox.</p>
              <button className="btn" onClick={() => sent(null)}>
                Send another message
              </button>
            </Empty>
          ) : (
            <Form kind="inbox" done={sent} submitLabel="Send message" />
          )}
        </section>
      </div>
    );
  if (page === "privacy")
    return (
      <article className="article">
        <h2>What appears in the directory</h2>
        <p>
          Approved profiles show your name, Rangunia as your hometown,
          institution, department and session. Optional profile photos, previous
          colleges, professional details, biographies and social links you
          provide can also appear publicly.
        </p>
        <h2>Admission Help Desk</h2>
        <p>
          Published student and alumni profiles may also appear by campus in the
          Admission Help Desk, using only their public contact details. You can
          opt out when applying or ask the team to remove your listing through
          the <a href="/contact">contact form</a>. Message drafts stay on your
          device until you choose to share them. Messages sent to the team go to
          the association inbox.
        </p>
        <h2>What stays private</h2>
        <p>
          Only administrators can review pending applications and their photos,
          gender information, and contact messages. Email addresses and phone
          numbers on profiles stay hidden from visitors unless you choose to
          publish them.
        </p>
        <h2>Corrections and removal</h2>
        <p>
          Applications, records and messages are stored until removed by
          administrators. To update or remove a profile, send us your name,
          institution and session through the{" "}
          <a href="/contact">contact form</a>.
        </p>
      </article>
    );
  return (
    <div className="aboutlayout">
      <article className="article">
        <h2>From Rangunia to campus</h2>
        <p className="preserve">{config.about}</p>
        <h2>What we do</h2>
        <p className="preserve">{config.mission}</p>
        <h2>Who can join?</h2>
        <p>
          Current students from Rangunia Upazila studying at a public university
          or government medical college in Bangladesh can apply for membership.
          Graduates can join the alumni directory. Choose your institution,
          department and session when you apply.
        </p>
        <div className="inline">
          {config.membersOpen && (
            <button className="btn" onClick={() => apply("members")}>
              Become a Member
            </button>
          )}
          {config.alumniOpen && (
            <button className="btn outline" onClick={() => apply("alumni")}>
              Join as Alumni
            </button>
          )}
        </div>
      </article>
      <div className="aboutseal">
        <img src={media(config.image) || "/seal.webp"} alt={config.name} />
        <h3>{config.name}</h3>
        <p>
          <MapPin />
          {config.location}
        </p>
      </div>
    </div>
  );
}
function Viewer({ selection, view, close, apply, committees }) {
  const { r, all } = selection,
    i = all.indexOf(r);
  const move = (index) => view(all[index], all);
  useEffect(() => {
    function key(e) {
      if (all.length > 1 && ["ArrowRight", "ArrowLeft"].includes(e.key))
        move((i + all.length + (e.key === "ArrowRight" ? 1 : -1)) % all.length);
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  });
  return (
    <Modal
      title={
        people.includes(r.kind) ? "Rangunia · " + labels[r.kind] : titleOf(r)
      }
      close={close}
      wide={r.kind === "gallery"}
    >
      <Details
        r={r}
        committee={committees.find((c) => c.id === r.parent)}
        apply={apply}
      />
      {all.length > 1 && (
        <div className="resultrow">
          {i + 1} of {all.length}
          <Stepper index={i} total={all.length} move={move} label="photo" />
        </div>
      )}
    </Modal>
  );
}
export default function Site({ initial }) {
  const page = initial.split("/")[0],
    kind = paths[page] || page;
  const [state, set] = useState({ items: [], config: defaults }),
    [error, fail] = useState(""),
    [loading, wait] = useState(true),
    [query, params] = useState(new URLSearchParams()),
    [form, show] = useState(null),
    [selection, select] = useState(null);
  const { items, config, admin } = state;
  const rows = (k) => items.filter((r) => r.kind === k);
  const posts = [...rows("posts").sort(sortDate), ...registrationPosts(config)];
  const committees = rows("committees").sort((a, b) => b.number - a.number);
  function view(r, all = []) {
    if (!Array.isArray(all)) all = [];
    select({ r, all });
    if (page === "gallery" || page === "events-notices") {
      const u = new URL(location.href);
      u.searchParams.set("item", r.id);
      window.history.replaceState(null, "", u);
    }
  }
  function close() {
    select(null);
    show(null);
    const u = new URL(location.href);
    u.searchParams.delete("item");
    u.searchParams.delete("photo");
    u.searchParams.delete("apply");
    if (u.pathname.endsWith("/apply")) u.pathname = "/" + page;
    window.history.replaceState(null, "", u);
  }
  function apply(k) {
    select(null);
    if (config[k + "Open"]) show(k);
  }
  async function load() {
    fail("");
    wait(true);
    try {
      const res = await request();
      set(res);
      const q = new URLSearchParams(location.search);
      params(q);
      if (
        (initial.endsWith("/apply") || q.has("apply")) &&
        ["members", "alumni"].includes(page) &&
        res.config[page + "Open"]
      )
        show(page);
      const list = res.items
        .filter((r) => r.kind === (page === "gallery" ? "gallery" : "posts"))
        .sort(sortDate);
      const record = list
        .concat(registrationPosts(res.config))
        .find((r) => r.id === (q.get("item") || q.get("photo")));
      if (record) select({ r: record, all: page === "gallery" ? list : [] });
    } catch (err) {
      fail(err.message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (page !== "admin") load();
  }, []);
  const custom = rows("pages").find((r) => r.section === pageLabels[page]);
  const header = custom
    ? [custom.title, custom.description]
    : Object.hasOwn(headings, page)
      ? headings[page]
      : ["Page not found", "We couldn’t find that page."];
  useEffect(() => {
    document.title = (page ? header[0] + " | " : "") + config.name;
  }, [page, config]);
  if (page === "admin")
    return (
      <Suspense
        fallback={<main className="loading">Opening administration…</main>}
      >
        <Admin initial={initial} />
      </Suspense>
    );
  if (config.maintenance && !admin)
    return (
      <iframe
        className="breakgame"
        title="Association maintenance break"
        src="/penalty-shootout.html?maintenance"
      />
    );
  const common = { config, rows, posts, committees, view, apply, query };
  return (
    <>
      {config.maintenance && admin && (
        <a className="maintenance" href="/admin/settings">
          Maintenance mode is on. Manage site settings.
        </a>
      )}
      <Header page={page} config={config} apply={apply} />
      <main>
        {error && (
          <div className="wrap error">
            {error} <button onClick={load}>Retry</button>
          </div>
        )}
        {!page ? (
          <Home {...common} />
        ) : page === "admission-help" ? (
          loading ? (
            <div className="loading" role="status">
              <LoaderCircle className="spin" /> Loading campuses…
            </div>
          ) : error ? null : (
            <AdmissionDesk
              header={header}
              items={items}
              paused={config.pauseAdmissionHelp}
              query={query}
            />
          )
        ) : (
          <>
            <section className="pageintro">
              <div className="wrap">
                <div>
                  <div className="eyebrow">
                    <MapPin />
                    {config.location}
                  </div>
                  <h1>{header[0]}</h1>
                  <p>{header[1]}</p>
                </div>
                {config[kind + "Open"] && (
                  <button className="btn" onClick={() => apply(kind)}>
                    <UserRoundPlus />
                    {joinLabels[kind]}
                  </button>
                )}
              </div>
            </section>
            <div className="wrap pagebody">
              {loading ? (
                <div className="loading">
                  <LoaderCircle className="spin" />
                  Loading…
                </div>
              ) : error ? null : people.includes(kind) ? (
                <Directory {...common} kind={kind} />
              ) : page === "events-notices" || page === "gallery" ? (
                <Updates {...common} gallery={page === "gallery"} />
              ) : ["privacy", "about", "contact"].includes(page) ? (
                <Information page={page} {...common} />
              ) : (
                <a href="/" className="btn">
                  Return home
                </a>
              )}
            </div>
          </>
        )}
      </main>
      <Footer admin={admin} config={config} />
      {form && <Application kind={form} close={close} />}
      {selection && (
        <Viewer
          selection={selection}
          view={view}
          close={close}
          apply={apply}
          committees={committees}
        />
      )}
    </>
  );
}
