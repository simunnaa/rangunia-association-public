import {
  institutions,
  officialName,
  findInstitutions,
} from "./institutions.js";

const campuses = new Map(institutions.map((c) => [c.name, c]));

// Match a whole name or an unambiguous alias. Never join people by substring.
export function matchCampus(text) {
  const name =
    officialName(text) ||
    officialName((text || "").replace(/\s*\([a-z]{2,9}\)\s*$/i, ""));
  return campuses.get(name);
}

export function contactMethods(profile) {
  // The public endpoint removes unshared contact fields and their visibility flags.
  const links = [];
  if (
    profile.email &&
    profile.showEmail !== false &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)
  ) {
    const [local, domain] = profile.email.split("@");
    links.push({
      key: "email",
      label: "Email",
      text: profile.email,
      href:
        "mailto:" +
        encodeURIComponent(local) +
        "@" +
        encodeURIComponent(domain),
    });
  }
  if (profile.phone && profile.showPhone !== false) {
    const dial = profile.phone.replace(/[\s()-]/g, "");
    if (/^\+?\d{7,25}$/.test(dial))
      links.push({
        key: "phone",
        label: "Call",
        text: profile.phone,
        href: "tel:" + dial,
      });
  }
  for (const [key, label] of [
    ["facebook", "Facebook"],
    ["linkedin", "LinkedIn"],
    ["social", "Social profile"],
  ]) {
    if (!profile[key]) continue;
    try {
      const url = new URL(profile[key]);
      if (
        ["http:", "https:"].includes(url.protocol) &&
        !url.username &&
        !url.password
      )
        links.push({ key, label, href: url.href, external: true });
    } catch {
      /* Ignore malformed legacy profile links. */
    }
  }
  return links;
}

export function sessionStart(value) {
  const start = String(value || "")
    .trim()
    .match(/^(\d{4})\s*[-–—/]\s*(\d{2}|\d{4})$/);
  if (!start || !String(Number(start[1]) + 1).endsWith(start[2])) return null;
  return Number(start[1]);
}

export function campusIndex(items) {
  const index = new Map(
    institutions.map((c) => [
      c.name,
      { ...c, people: [], students: 0, alumni: 0, reachable: 0 },
    ]),
  );
  for (const r of items) {
    if (
      !["members", "alumni"].includes(r.kind) ||
      r.hideFromAdmission ||
      (r.state && r.state !== "published")
    )
      continue;
    const campus = index.get(matchCampus(r.university)?.name);
    if (!campus) continue;
    const links = contactMethods(r);
    campus.people.push({ profile: r, links, year: sessionStart(r.session) });
    if (r.kind === "members") campus.students++;
    else campus.alumni++;
    if (links.length) campus.reachable++;
  }
  for (const c of index.values()) {
    c.people.sort(
      (a, b) =>
        Number(!a.links.length) - Number(!b.links.length) ||
        Number(a.profile.kind === "alumni") -
          Number(b.profile.kind === "alumni") ||
        (b.year || 0) - (a.year || 0) ||
        a.profile.name.localeCompare(b.profile.name),
    );
  }
  return index;
}

export function searchCampuses(
  index,
  { text = "", type = "", direct = false } = {},
) {
  const hits = findInstitutions(text, type)
    .map((c) => index.get(c.name))
    .filter((c) => !direct || c.reachable > 0);
  // Preserve alias relevance when searching. For browsing, put live contacts first.
  if (!text.trim())
    hits.sort(
      (a, b) =>
        b.reachable - a.reachable ||
        b.people.length - a.people.length ||
        a.name.localeCompare(b.name),
    );
  return hits;
}

export function matchingPeople(
  people,
  { kind = "", department = "", before = "", direct = false } = {},
) {
  return people.filter(
    ({ profile: p, links, year }) =>
      (!kind || p.kind === kind) &&
      (!department || p.department === department) &&
      (!before || (year !== null && year < Number(before))) &&
      (!direct || links.length > 0),
  );
}

export const topics = [
  [
    "Admission preparation",
    "how to prepare for the admission test",
    "ভর্তি পরীক্ষার প্রস্তুতি",
  ],
  ["Choosing a department", "choosing a department", "বিভাগ নির্বাচন"],
  [
    "Admission documents",
    "the documents needed for admission",
    "ভর্তির জন্য প্রয়োজনীয় কাগজপত্র",
  ],
  [
    "Getting to campus",
    "getting to campus from Rangunia",
    "রাঙ্গুনিয়া থেকে ক্যাম্পাসে যাওয়ার উপায়",
  ],
  [
    "Accommodation",
    "finding a place to stay near campus",
    "ক্যাম্পাসের কাছে থাকার ব্যবস্থা",
  ],
  [
    "Starting classes",
    "what to expect during the first week of classes",
    "ক্লাসের প্রথম সপ্তাহের প্রস্তুতি",
  ],
];
export function messageFor(campus, topic, bangla) {
  const [, en, bn] = topics[topic];
  return bangla
    ? "আসসালামু আলাইকুম। রাঙ্গুনিয়ার অ্যাডমিশন হেল্প ডেস্ক থেকে আপনার প্রোফাইল পেয়েছি। " +
        campus +
        " সম্পর্কে জানতে চাই। সময় হলে " +
        bn +
        " নিয়ে একটু পরামর্শ দিতে পারবেন? ধন্যবাদ।"
    : "Hello! I found your profile through Rangunia’s Admission Help Desk. Could you share some advice on " +
        en +
        " at " +
        campus +
        " when you have a moment? Thank you!";
}
