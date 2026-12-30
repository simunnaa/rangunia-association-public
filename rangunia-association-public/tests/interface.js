import { JSDOM } from "jsdom";
import { build } from "vite";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import { rmSync } from "node:fs";

// Mount the same React components against the Express test agents, including their cookies.
export async function exerciseInterface(visitor, owner) {
  const folder = "node_modules/.rangunia-view-tests";
  const [bundle] = [].concat(
    await build({
      logLevel: "error",
      build: { ssr: "app/site.jsx", outDir: folder, emptyOutDir: true },
    }),
  );
  const file = bundle.output.find((i) => i.isEntry).fileName;
  const dom = new JSDOM("<!DOCTYPE html><div id='root'></div>", {
    url: "http://localhost/",
  });
  const w = dom.window;
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  const originalFetch = globalThis.fetch,
    originalForm = globalThis.FormData;
  Object.assign(globalThis, {
    window: w,
    document: w.document,
    location: w.location,
    FormData: w.FormData,
    matchMedia: () => ({ matches: true }),
  });
  let agent = visitor;
  globalThis.fetch = async (url, init = {}) => {
    const req =
      init.method === "POST"
        ? agent.post(url).set(init.headers).send(JSON.parse(init.body))
        : agent.get(url);
    const response = await req;
    return {
      status: response.status,
      ok: response.ok,
      json: async () => response.body,
    };
  };
  let root;
  try {
    const React = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { default: Site } = await import("../" + folder + "/" + file);
    root = createRoot(document.querySelector("#root"));
    let key = 0;
    const $ = (s) => document.querySelector(s);
    const until = async (fn) => {
      for (let i = 0; i < 200; i++) {
        if (fn()) return;
        await wait(15);
      }
      throw Error(
        "Missing UI state " +
          String(fn) +
          " — " +
          document.body.textContent.slice(-500),
      );
    };
    const mount = async (route, expected, auth = visitor) => {
      agent = auth;
      w.history.replaceState(null, "", "/" + route);
      root.render(React.createElement(Site, { key: ++key, initial: route }));
      await until(() => $(expected));
    };
    const type = (field, value) => {
      const el = $('input[name="' + field + '"]');
      assert.ok(el, field);
      Object.getOwnPropertyDescriptor(
        w.HTMLInputElement.prototype,
        "value",
      ).set.call(el, value);
      el.dispatchEvent(new w.Event("input", { bubbles: true }));
    };
    await mount("", ".homecounts");
    assert.equal(document.querySelectorAll("header .brandname>span").length, 3);
    assert.deepEqual(
      [...document.querySelectorAll("header nav a")].map((a) => a.textContent),
      [
        "Home",
        "About",
        "Advisors",
        "Executive Committee",
        "Members",
        "Alumni",
        "Admission Help",
        "Events & Notices",
        "Gallery",
        "Contact",
      ],
    );
    assert.equal($(".scene img.show").getAttribute("src"), "/gumai-beel.webp");
    $('button[aria-label="Next photo"]').click();
    await until(
      () => $(".scene img.show").getAttribute("src") === "/karnaphuli.webp",
    );
    $(".join").click();
    await until(() => $("dialog[open] .form"));
    const campus = () => $('input[name="university"][role="combobox"]');
    const options = () => [
      ...document.querySelectorAll(".institution [role=option]"),
    ];
    const press = (key) =>
      campus().dispatchEvent(
        new w.KeyboardEvent("keydown", {
          key,
          bubbles: true,
          cancelable: true,
        }),
      );
    campus().focus();
    await until(() => options().length === 102);
    $(".institution-tabs button:last-child").click();
    await until(() => options().length === 41);
    type("university", "Unlisted college");
    await until(() => options().length === 0 && !campus().validity.valid);
    type("university", "DMC");
    await until(() =>
      options()[0]?.textContent.includes("Dhaka Medical College"),
    );
    options()[0].click();
    await until(
      () =>
        campus().value === "Dhaka Medical College" &&
        campus().validity.valid &&
        !$("[role=listbox]"),
    );
    campus().blur();
    for (const [field, value] of Object.entries({
      name: "Campus Tester",
      department: "English",
      session: "2023-24",
      email: "campus@example.test",
    }))
      type(field, value);
    $("dialog .agree input").click();
    await wait(20);
    $("dialog .actions .btn:not(.outline)").click();
    await until(() =>
      document.body.textContent.includes("Application received"),
    );
    await mount("admin", "form.credentials");
    assert.ok($("input[name=identifier]") && $("input[name=password]"));
    await mount("admin/member-applications", ".adminrows", owner);
    const target = [...document.querySelectorAll(".record")].find((el) =>
      el.textContent.includes("Campus Tester"),
    );
    assert.ok(target);
    target.click();
    await until(() => $("dialog[open] .recordactions"));
    const button = [...document.querySelectorAll(".recordactions button")].find(
      (b) => b.textContent.includes("Approve"),
    );
    button.click();
    await until(
      () =>
        !$("dialog") && !document.body.textContent.includes("Campus Tester"),
    );
    await mount("members", ".peoplegrid");
    assert.ok(document.body.textContent.includes("Campus Tester"));
    assert.ok(
      [...document.querySelectorAll(".person")].some(
        (r) =>
          r.textContent.includes("Campus Tester") &&
          r.textContent.includes("Dhaka Medical College"),
      ),
    );
    assert.ok(
      $('select[aria-label="All institutions"]').textContent.includes(
        "Dhaka Medical College",
      ),
    );
    // Ad filters can hide a whole section when its CSS classes start with "ad-".
    const checkDeskClasses = () =>
      assert.equal(
        $('main [class^="ad-"], main [class*=" ad-"]'),
        null,
        "Use a Help Desk class name that content filters will leave visible",
      );
    await mount("admission-help", ".helpdesk-campus");
    checkDeskClasses();
    assert.equal($("header nav a.active").textContent, "Admission Help");
    type("campus", "DMC");
    await until(() => document.querySelectorAll(".helpdesk-campus").length === 1);
    $(".helpdesk-campus").click();
    await until(() => $(".helpdesk-card"));
    checkDeskClasses();
    assert.match($(".helpdesk-selected").textContent, /Dhaka Medical College/);
    assert.match($(".helpdesk-card").textContent, /Campus Tester/);
    assert.match($(".helpdesk-card").textContent, /No public contact/);
    assert.ok(!document.body.textContent.includes("campus@example.test"));
    $(".helpdesk-card .btn").click();
    await until(() => $("dialog[open] .form"));
    assert.match($('input[name="subject"]').value, /Dhaka Medical College/);
    assert.match($('textarea[name="message"]').value, /English/);
    $("dialog button[aria-label=Close]").click();
    await until(() => !$("dialog"));
    $(".helpdesk-people .helpdesk-tools button").click();
    await until(() => $(".helpdesk-search"));
    type("campus", "DU");
    await until(
      () => $(".helpdesk-campus strong")?.textContent === "University of Dhaka",
    );
    $(".helpdesk-campus").click();
    await until(() => $(".helpdesk-role.alumni"));
    $(".helpdesk-card .btn").click();
    await until(() => $("dialog[open] .helpdesk-methods"));
    checkDeskClasses();
    const mail = () => $('dialog a[href^="mailto:"]');
    assert.ok(mail().href.startsWith("mailto:applicant@example.test?"));
    assert.equal($('dialog a[href^="tel:"]'), null);
    $("dialog button[lang=bn]").click();
    await until(() => $("dialog textarea[lang=bn]"));
    assert.match(new URL(mail().href).searchParams.get("body"), /ভর্তি/);
    await mount("alumni/apply", "dialog[open] .institution");
    campus().focus();
    await until(() => options().length === 102);
    type("university", "SUST");
    await until(() => options()[0]?.textContent.includes("Shahjalal"));
    press("ArrowDown");
    await until(() => campus().hasAttribute("aria-activedescendant"));
    press("Enter");
    await until(
      () =>
        campus().value === "Shahjalal University of Science and Technology" &&
        !$("[role=listbox]"),
    );
    campus().click();
    await until(() => options().length === 102);
    type("university", "new query");
    press("Escape");
    await until(
      () => campus().value.startsWith("Shahjalal") && !$("[role=listbox]"),
    );
    for (const route of [
      "members",
      "alumni",
      "advisors",
      "officers",
      "developers",
    ]) {
      await mount(
        "admin/" + route,
        'aside nav a.selected[href="/admin/' + route + '"]',
        owner,
      );
      await until(() => $(".adminhead .btn"));
      $(".adminhead .btn").click();
      await until(() => campus());
      campus().focus();
      await until(() => options().length === 102);
      $(".institution-tabs button:nth-child(2)").click();
      await until(() => options().length === 61);
      type("university", "CUET");
      await until(() =>
        options()[0]?.textContent.includes(
          "Chittagong University of Engineering",
        ),
      );
      options()[0].click();
      await until(
        () =>
          campus().value ===
          "Chittagong University of Engineering and Technology",
      );
    }
    await mount("admin/settings", ".admincard .form", owner);
    assert.ok($("input[name=location]"));
    await mount("admin/profile", "input[name=currentPassword]", owner);
    assert.ok($("input[name=newPassword]"));
  } finally {
    root?.unmount();
    dom.window.close();
    globalThis.fetch = originalFetch;
    globalThis.FormData = originalForm;
    for (const k of ["window", "document", "location", "matchMedia"])
      delete globalThis[k];
    rmSync(folder, { recursive: true, force: true });
  }
}
