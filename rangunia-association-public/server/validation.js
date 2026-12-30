import { officialName } from "../lib/institutions.js";
import { schemas, people } from "../lib/association.js";
import sharp from "sharp";
import { randomUUID as uid } from "node:crypto";
export function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}
const clean = (v) => (typeof v === "string" ? v.trim() : "");
export function publicRow(row) {
  const rec = { ...row };
  if (people.includes(row.kind)) {
    if (!rec.showPhone) delete rec.phone;
    if (!rec.showEmail) delete rec.email;
    delete rec.gender;
    delete rec.showPhone;
    delete rec.showEmail;
  }
  delete rec.version;
  delete rec.application;
  delete rec.note;
  delete rec.state;
  return rec;
}
export function values(kind, raw, publicForm, previousInstitution) {
  const out = {};
  for (const field of schemas[kind]) {
    const { key, type, label, required, options } = field;
    if (type === "image" || type === "password") continue;
    if (type === "checkbox") {
      out[key] = raw[key] === true;
      continue;
    }
    let value = clean(raw[key]);
    if (type === "number" || type === "positive") {
      if (publicForm || (!value && type === "number")) value = "0";
      if (!/^\d{1,5}$/.test(value) || (+value < 1 && type === "positive"))
        fail("Enter a valid " + label.toLowerCase() + ".");
      value = String(+value);
    }
    if (!value && required) fail(label + " is required.");
    if (!value) continue;
    if (
      value.length > (type === "textarea" ? 12000 : type === "url" ? 1000 : 254)
    )
      fail(label + " is too long.");
    // Let an administrator keep an existing legacy value on an unrelated edit.
    if (
      type === "university" &&
      (publicForm || value !== previousInstitution)
    ) {
      const listed = officialName(value);
      if (!listed)
        fail(
          "Select a public university or government medical college from the list.",
        );
      value = listed;
    }
    if (type === "select" && !options.includes(value))
      fail("Choose a valid " + label.toLowerCase() + ".");
    if (type === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        fail("Check the email address.");
      value = value.toLowerCase();
    }
    if (type === "url") {
      let parsed;
      try {
        parsed = new URL(value);
      } catch {
        fail("Please enter the full link for " + label + ".");
      }
      if (
        !["https:", "http:"].includes(parsed.protocol) ||
        parsed.username ||
        parsed.password
      )
        fail("Use a web address beginning with https://");
      value = parsed.href;
    }
    if (type === "tel" && !/^\+?[\d ()-]{7,25}$/.test(value))
      fail("Check your phone number.");
    if (
      type === "date" &&
      (!/^\d{4}-\d\d-\d\d$/.test(value) ||
        isNaN(Date.parse(value)) ||
        new Date(value).toISOString().slice(0, 10) !== value)
    )
      fail("Enter a valid date.");
    if (type === "time" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value))
      fail("Enter a valid time.");
    if (key === "session") {
      const match = value.match(/^(\d{4})\s*[-–—/]\s*(\d\d|\d{4})$/);
      if (
        !match ||
        ![
          (+match[1] + 1).toString(),
          (+match[1] + 1).toString().slice(-2),
        ].includes(match[2])
      )
        fail("Use consecutive academic years, e.g. 2022–23.");
      value = match[1] + "–" + match[2].slice(-2);
    }
    out[key] = value;
  }
  if (people.includes(kind)) out.hometown = "Rangunia";
  if (out.start && out.end && out.end < out.start)
    fail("The term must end after its start date.");
  return out;
}
export async function photos(kind, old, raw, out, added, removed) {
  for (const { key, required } of schemas[kind].filter(
    (f) => f.type === "image",
  )) {
    const input = raw[key];
    if (old?.[key] && input === old[key]) {
      out[key] = input;
      continue;
    }
    if (old?.[key]) removed.push(old[key]);
    if (!input) {
      if (required) fail("Please add an image.");
      continue;
    }
    if (
      typeof input !== "string" ||
      !input.startsWith("data:image/webp;base64,") ||
      input.length > 7000000
    )
      fail("Please upload a photo up to 5 MB.");

    let bytes;
    try {
      const source = sharp(Buffer.from(input.slice(23), "base64"), {
        limitInputPixels: 25000000,
        failOn: "error",
      });
      const meta = await source.metadata();
      if (meta.format !== "webp" || meta.pages > 1) throw new Error();
      const size = people.includes(kind) ? 960 : 2400;
      bytes = await source
        .rotate()
        .resize({
          width: size,
          height: size,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 88 })
        .toBuffer();
    } catch {
      fail("Use a valid WebP photo.");
    }
    if (bytes.length > 5242880) fail("Please upload a smaller photo.");
    out[key] = uid();
    added.push({ _id: out[key], bytes });
  }
}
