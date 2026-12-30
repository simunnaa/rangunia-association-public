export const name = "Public University Student Association of Rangunia";
export const defaults = {
  name,
  location: "Rangunia, Chattogram",
  intro:
    "Connecting students and alumni from Rangunia across Bangladesh’s public universities and government medical colleges.",
  about:
    "We bring together students and graduates of public universities and government medical colleges who call Rangunia Upazila home. From choosing a department to settling into a new campus, it helps to know someone who has been there.",
  mission:
    "We help students find peers on other campuses, connect with alumni for career guidance and organise activities back home in Rangunia.",
  membersOpen: true,
  alumniOpen: true,
  announcements: true,
  pauseAdmissionHelp: false,
  maintenance: false,
};
export const pageLabels = {
  about: "About",
  members: "Members",
  alumni: "Alumni",
  "admission-help": "Admission Help Desk",
  advisors: "Advisors",
  "executive-committee": "Executive Committee",
  "events-notices": "Events & Notices",
  gallery: "Gallery",
  contact: "Contact",
  developer: "Developer Connect",
  privacy: "Privacy Notice",
};
export const labels = {
  pages: "Page titles",
  members: "Members",
  alumni: "Alumni",
  advisors: "Advisors",
  committees: "Executive committees",
  officers: "Committee members",
  posts: "Events & notices",
  gallery: "Gallery",
  sponsors: "Sponsors",
  slides: "Home slideshow",
  developers: "Developers",
  inbox: "Contact inbox",
  settings: "Site settings",
  admins: "Administrators",
};
export const single = {
  pages: "page title",
  members: "member",
  alumni: "alumni profile",
  advisors: "advisor",
  committees: "committee",
  officers: "committee member",
  posts: "update",
  gallery: "photo",
  sponsors: "sponsor",
  slides: "slide",
  developers: "developer",
  inbox: "message",
  admins: "administrator",
};
export const people = [
  "members",
  "alumni",
  "advisors",
  "officers",
  "developers",
];
const f = (
  key,
  label,
  type = "text",
  required = false,
  placeholder = "",
  extra = {},
) => ({ key, label, type, required, placeholder, ...extra });
const required = (k, l, p = "", t = "text") => f(k, l, t, true, p);
const check = (k, l) => f(k, l, "checkbox");
const image = (l = "Photo", req = false, k = "image") => f(k, l, "image", req);
const select = (k, l, options, req = true) =>
  f(k, l, "select", req, "", { options });
const order = f("order", "Display order", "number", false, "0");
const identity = [
  required("name", "Full name"),
  required(
    "university",
    "Public university or government medical college",
    "Name, city or abbreviation",
    "university",
  ),
  required("department", "Department", "e.g. Software Engineering"),
  required("session", "Academic session", "e.g. 2022–23"),
];
const contacts = [
  f("email", "Email address", "email"),
  f("phone", "Phone number", "tel", false, "01XXXXXXXXX"),
  f("facebook", "Facebook profile", "url", false, "https://facebook.com/…"),
  f("linkedin", "LinkedIn profile", "url", false, "https://linkedin.com/in/…"),
  f("social", "Other social profile", "url", false, "https://…"),
];
const sharing = [
  check("showEmail", "Show my email address publicly"),
  check("showPhone", "Show my phone number publicly"),
];
const biography = f("bio", "Short biography", "textarea");
const directory = (extra = [], apply = false) => [
  ...identity,
  ...extra,
  ...contacts.map((x) =>
    apply && x.key === "email" ? { ...x, required: true } : x,
  ),
  image("Profile photo"),
  ...sharing,
  ...(apply
    ? [
        check(
          "hideFromAdmission",
          "Hide this profile from the Admission Help Desk",
        ),
      ]
    : []),
  order,
];
const committee = f("parent", "Executive committee", "committee");
const date = required("date", "Date", "", "date");
export const schemas = {
  pages: [
    select("section", "Page", Object.values(pageLabels)),
    required("title", "Page heading"),
    required("description", "Introduction", "", "textarea"),
  ],
  members: directory(
    [
      f("college", "Previous college"),
      select(
        "gender",
        "Gender",
        ["Female", "Male", "Other", "Prefer not to say"],
        false,
      ),
    ],
    true,
  ),
  alumni: directory(
    [
      required("profession", "Profession"),
      f("organization", "Organisation"),
      f("city", "City"),
      f("country", "Country", "text", false, "Bangladesh"),
      biography,
    ],
    true,
  ),
  advisors: directory([
    required("position", "Designation"),
    f("organization", "Organisation"),
    biography,
  ]),
  officers: directory([
    { ...committee, required: true },
    required("position", "Position", "President, Secretary, …"),
  ]),
  developers: directory([
    required("position", "Role"),
    f("github", "GitHub profile", "url"),
    biography,
  ]),
  committees: [
    required("number", "Committee number", "1", "positive"),
    required("term", "Tenure", "2026–27"),
    f("start", "Start date", "date"),
    f("end", "End date", "date"),
    f("description", "Description", "textarea"),
    check("current", "Set as the current committee"),
  ],
  posts: [
    select("type", "Type", ["Notice", "Event", "Activity"]),
    required("title", "Title"),
    date,
    f("time", "Time in Bangladesh", "time"),
    f("location", "Location"),
    f("category", "Category"),
    committee,
    required("description", "Details", "", "textarea"),
    image("Cover image"),
    f("link", "Registration or information link", "url"),
    check("important", "Mark as important"),
    check("featured", "Feature on the home page"),
  ],
  gallery: [
    required("title", "Caption"),
    date,
    required("category", "Category"),
    committee,
    f("description", "Description", "textarea"),
    image("Gallery photo", true),
  ],
  slides: [
    required("title", "Slide title"),
    f("location", "Location"),
    image("Landscape image", true),
    order,
  ],
  sponsors: [
    required("name", "Organisation"),
    f("category", "Sponsor type"),
    f("representative", "Representative"),
    f("position", "Position"),
    f("website", "Website", "url"),
    f("email", "Public email", "email"),
    image("Square logo"),
    image("Representative photo", false, "portrait"),
    order,
  ],
  inbox: [
    required("name", "Your name"),
    required("email", "Email address", "", "email"),
    required("subject", "Subject"),
    required("message", "Message", "", "textarea"),
  ],
  admins: [
    required("name", "Display name"),
    required("username", "Username", "e.g. rangunia_admin"),
    required("email", "Email address", "", "email"),
    f(
      "password",
      "Password (required for new accounts)",
      "password",
      false,
      "At least 12 characters",
    ),
  ],
  settings: [
    required("name", "Association name"),
    required("location", "Location"),
    image("Association logo"),
    required("intro", "Home introduction", "", "textarea"),
    required("about", "About the association", "", "textarea"),
    required("mission", "Our purpose", "", "textarea"),
    f("email", "Public contact email", "email"),
    f("phone", "Public contact phone", "tel"),
    f("facebook", "Facebook page", "url"),
    f("linkedin", "LinkedIn page", "url"),
    check("membersOpen", "Accept membership applications"),
    check("alumniOpen", "Accept alumni applications"),
    check(
      "pauseAdmissionHelp",
      "Pause the Admission Help Desk and hide its navigation links",
    ),
    check("announcements", "Show registration notices when forms are open"),
    check(
      "includeLocalPhotos",
      "Include hometown photos alongside uploaded slides",
    ),
    check("maintenance", "Enable maintenance mode with penalty shootout"),
  ],
};
export const ordinal = (n) =>
  n + ([, "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || "th");
export const titleOf = (r) =>
  r.kind === "committees"
    ? ordinal(+r.number) + " Executive Committee"
    : r.kind === "inbox"
      ? r.subject
      : r.name || r.title;
export function media(id) {
  return id ? "/api/media?id=" + encodeURIComponent(id) : "";
}
export function readableDate(s, year = true) {
  return s
    ? new Date(s.slice(0, 10) + "T12:00:00Z").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        ...(year ? { year: "numeric" } : {}),
        timeZone: "Asia/Dhaka",
      })
    : "";
}
export function eventMatches(r, filter, at = new Date()) {
  if (!filter) return true;
  if (!["Upcoming", "Past"].includes(filter)) return r.type === filter;
  if (r.type !== "Event" || !r.date) return false;
  const end = Date.parse(r.date + "T" + (r.time || "23:59") + ":59+06:00");
  return filter === "Upcoming" ? end >= at.getTime() : end < at.getTime();
}
export function registrationPosts(config) {
  if (!config.announcements) return [];
  return ["members", "alumni"]
    .filter((k) => config[k + "Open"])
    .map((k) => ({
      id: "join-" + k,
      kind: "posts",
      type: "Notice",
      category: "Registration",
      apply: k,
      title:
        k === "members"
          ? "Membership applications are open for students from Rangunia"
          : "Alumni can now join the Rangunia directory",
      description:
        k === "members"
          ? "If you’re from Rangunia and studying at a public university or government medical college in Bangladesh, choose your institution and enter your department and academic session. Your profile will appear in the directory after review."
          : "Graduates from Rangunia can share their institution, department, session and current profession. Add a social profile so students can reach you for guidance. Your profile will appear after review.",
    }));
}
