import test from "node:test";
import assert from "node:assert/strict";
import { publicRow } from "../server/validation.js";
import { institutions } from "../lib/institutions.js";
import {
  campusIndex,
  contactMethods,
  matchCampus,
  matchingPeople,
  messageFor,
  searchCampuses,
  sessionStart,
  topics,
} from "../lib/admission.js";

const current = {
  kind: "members",
  name: "Test Student",
  university: "SUST",
  department: "Physics",
  session: "2022–23",
};
const graduate = {
  ...current,
  kind: "alumni",
  name: "Test Graduate",
  session: "2019-2020",
  email: "graduate@example.test",
  showEmail: true,
};

test("The campus search accepts aliases but never guesses a profile's institution", () => {
  const index = campusIndex([
    current,
    graduate,
    { ...current, university: "Dhaka" },
    { ...current, university: "Private Medical College" },
  ]);
  assert.equal(index.size, institutions.length);
  assert.equal(matchCampus("BMU"), undefined);
  assert.equal(matchCampus("Dhaka"), undefined);
  assert.equal(
    matchCampus("Chattogram Medical College").name,
    "Chittagong Medical College",
  );
  assert.equal(
    matchCampus("University of Dhaka (DU)").name,
    "University of Dhaka",
  );
  const campus = searchCampuses(index, { text: "s.u.s.t." })[0];
  assert.equal(campus.students, 1);
  assert.equal(campus.alumni, 1);
  assert.equal(campus.reachable, 1);
  assert.deepEqual(searchCampuses(index, { direct: true }), [campus]);
  assert.equal(
    searchCampuses(index, { type: "medical", direct: true }).length,
    0,
  );
  assert.equal(
    searchCampuses(index, { text: "ঢামেক" })[0].name,
    "Dhaka Medical College",
  );
  assert.equal(
    [...index.values()].reduce((n, c) => n + c.people.length, 0),
    2,
  );
});

test("The shared list excludes opted out, unpublished and unrelated records", () => {
  const data = [
    current,
    graduate,
    { ...graduate, hideFromAdmission: true },
    { ...current, hideFromAdmission: true },
    { ...graduate, state: "pending" },
    { ...current, state: "rejected" },
    { ...current, state: "hidden" },
    { ...current, kind: "advisors" },
    { ...current, kind: "inbox" },
    { ...current, university: "CUET" },
  ];
  const people = campusIndex(data).get(matchCampus("SUST").name).people;
  assert.deepEqual(
    people.map((r) => r.profile),
    [graduate, current],
  );
  assert.deepEqual(matchingPeople(people, { direct: true }), [people[0]]);
  assert.deepEqual(matchingPeople(people, { kind: "members" }), [people[1]]);
});

test("Only public contact fields are linked and unsafe or invalid links are ignored", () => {
  const profile = {
    ...current,
    email: "student+desk@example.test",
    phone: "+880 0000-000000",
    facebook: "https://profiles.example.test/example",
    social: "javascript:alert(1)",
    linkedin: "https://sample-user@profile.invalid/",
  };
  const visible = contactMethods(publicRow(profile));
  assert.deepEqual(
    visible.map((l) => l.key),
    ["facebook"],
  );
  assert.ok(visible[0].external);
  assert.deepEqual(
    contactMethods(
      publicRow({ ...profile, showEmail: true, showPhone: true }),
    ).map((l) => l.href),
    [
      "mailto:student%2Bdesk@example.test",
      "tel:+8800000000000",
      profile.facebook,
    ],
  );
  assert.deepEqual(
    contactMethods({
      ...profile,
      showPhone: false,
      showEmail: false,
      facebook: "malformed",
    }),
    [],
  );
});

test("The senior filter compares starting years and excludes unknown or same sessions", () => {
  assert.equal(sessionStart("2023/24"), 2023);
  assert.equal(sessionStart("2023 - 2024"), 2023);
  assert.equal(sessionStart("2023–2025"), null);
  const people = campusIndex([
    current,
    graduate,
    { ...current, session: "unknown" },
  ]).get(matchCampus("SUST").name).people;
  const seniors = matchingPeople(people, {
    department: "Physics",
    before: "2022",
  });
  assert.deepEqual(
    seniors.map((r) => r.profile),
    [graduate],
  );
  assert.deepEqual(
    matchingPeople(people, { kind: "members", before: "2022" }),
    [],
  );
  assert.equal(matchingPeople(people, { before: "2023" }).length, 2);
  assert.equal(matchingPeople(people, { department: "History" }).length, 0);
});

test("Applicants and new students have English and Bangla prompts for the same campus", () => {
  const name = matchCampus("CU").name;
  for (const [i, [, en, bn]] of topics.entries()) {
    assert.ok(messageFor(name, i, false).includes(en));
    assert.ok(messageFor(name, i, true).includes(bn));
    for (const lang of [false, true])
      assert.ok(messageFor(name, i, lang).includes(name));
  }
});
