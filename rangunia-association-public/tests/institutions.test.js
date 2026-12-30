import test from "node:test";
import assert from "node:assert/strict";
import { people, schemas } from "../lib/association.js";
import {
  findInstitutions,
  officialName,
  institutions,
  campusOptions,
  campusMatches,
} from "../lib/institutions.js";
import { values } from "../server/validation.js";

test("All five profile forms use one list of public institutions", () => {
  assert.equal(findInstitutions("", "university").length, 61);
  assert.equal(findInstitutions("", "medical").length, 41);
  assert.equal(new Set(institutions.map((r) => r.name)).size, 102);
  for (const row of institutions) {
    assert.equal(officialName(row.name), row.name);
    assert.equal(findInstitutions(row.name)[0].name, row.name);
  }
  for (const kind of people) {
    const field = schemas[kind].find((f) => f.key === "university");
    assert.ok(field.required);
    assert.equal(field.type, "university");
  }
  for (const name of [
    "Armed Forces Medical College",
    "Narsingdi Medical College",
    "Thakurgaon Medical College",
    "Government Employees Medical College",
    "Dhaka Central University",
    "Shariatpur Agricultural University",
  ]) {
    assert.equal(officialName(name), name);
  }
  for (const text of [
    "Army Medical College",
    "Navy Medical College",
    "Private Medical College",
    "Bangladesh Medical College",
  ]) {
    assert.equal(officialName(text), "");
    assert.equal(findInstitutions(text, "medical").length, 0);
  }
});

test("Campus search understands abbreviations, former names and alternate spellings", () => {
  assert.equal(
    findInstitutions("s.u.s.t.")[0].name,
    "Shahjalal University of Science and Technology",
  );
  assert.equal(findInstitutions("ঢামেক")[0].name, "Dhaka Medical College");
  assert.equal(
    findInstitutions("BSMMU")[0].name,
    "Bangladesh Medical University",
  );
  assert.equal(
    findInstitutions("M Abdur Rahim")[0].name,
    "Dinajpur Medical College",
  );
  assert.equal(
    officialName("Chattogram Medical College"),
    "Chittagong Medical College",
  );
  assert.equal(
    officialName("Khulna University of Engineering & Technology"),
    "Khulna University of Engineering and Technology",
  );
  assert.equal(officialName("BMU"), "");
  assert.equal(officialName("SAU"), "");
  assert.equal(officialName("Dhaka"), "");
  assert.ok(campusMatches("University of Chittagong", "ctg"));
  assert.ok(campusMatches("Comilla University", "Cumilla"));
  assert.deepEqual(
    campusOptions([
      { university: "DMC" },
      { university: "Dhaka Medical College" },
      { university: "Historic record" },
    ]),
    ["Dhaka Medical College", "Historic record"],
  );
});
test("New public and admin submissions require a listed institution, leaving unrelated legacy edits intact", () => {
  const sample = {
    name: "Test Student",
    department: "MBBS",
    university: "DMC",
    session: "2023-24",
    email: "test@example.test",
  };
  assert.equal(
    values("members", sample, true).university,
    "Dhaka Medical College",
  );
  const legacy = { ...sample, university: "Unlisted campus" };
  for (const publicForm of [true, false]) {
    assert.throws(
      () => values("members", legacy, publicForm),
      /government medical college/,
    );
    assert.throws(
      () =>
        values(
          "members",
          { ...sample, university: "Army Medical College Bogura" },
          publicForm,
        ),
      /government medical college/,
    );
  }
  assert.equal(
    values("members", legacy, false, legacy.university).university,
    legacy.university,
  );
  assert.throws(
    () => values("members", legacy, true, legacy.university),
    /government medical college/,
  );
});
