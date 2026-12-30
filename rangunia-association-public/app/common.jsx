"use client";
import InstitutionPicker from "./InstitutionPicker.jsx";
import React, { useEffect, useRef, useState } from "react";
import {
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  MapPin,
  LoaderCircle,
  Search,
  Files,
  Mail,
  Phone,
  Globe,
  CalendarDays,
  Clock3,
  Link2,
} from "lucide-react";
import {
  schemas,
  people,
  titleOf,
  media,
  readableDate,
  labels,
  single,
} from "../lib/association.js";

export async function request(body, admin = false) {
  const res = await fetch(
    "/api/portal" + (admin ? "?admin=1" : ""),
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Association": "1" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const data = await res
    .json()
    .catch(() => ({ error: "Connection interrupted. Please retry." }));
  if (!res.ok || data.error)
    throw Object.assign(
      new Error(data.error || "Unable to load the website."),
      {
        status: res.status,
      },
    );
  return data;
}
export function Modal({ title, close, children, wide = false, busy = false }) {
  const dialog = useRef();
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      el.close();
    };
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={dialog}
      className={wide ? "modal wide" : "modal"}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current && !busy) close();
      }}
    >
      <div className="dialogbody">
        <div className="modaltop">
          <h2>{title}</h2>
          <button
            className="icon"
            type="button"
            aria-label="Close"
            onClick={close}
            disabled={busy}
          >
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Empty({ title, children, icon: Icon = Files }) {
  return (
    <div className="empty">
      <Icon size={35} />
      <h3>{title}</h3>
      {children}
    </div>
  );
}
export function Paginator({ page, setPage, total, limit = 12 }) {
  const pages = Math.ceil(total / limit);
  if (pages <= 1) return null;
  return (
    <div className="pages">
      <button
        className="icon"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => setPage(page - 1)}
      >
        <ChevronLeft />
      </button>
      Page {page} of {pages}
      <button
        className="icon"
        aria-label="Next page"
        disabled={page >= pages}
        onClick={() => setPage(page + 1)}
      >
        <ChevronRight />
      </button>
    </div>
  );
}
export function SearchBox({ value, onChange, placeholder = "Search by name" }) {
  return (
    <label className="search">
      <Search size={19} />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
export function Filter({ label, options, value, onChange }) {
  return (
    <select
      aria-label={label}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{label}</option>
      {options.map((o) => (
        <option key={o.id || o} value={o.id || o}>
          {o.id ? o.title : o}
        </option>
      ))}
    </select>
  );
}
export function Avatar({ r }) {
  return r.image ? (
    <img
      className="avatar"
      src={media(r.image)}
      alt={r.name || r.title}
      loading="lazy"
    />
  ) : (
    <span className="avatar">
      {(r.name || "")
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")}
    </span>
  );
}
export function ContactLinks({ r }) {
  return (
    <div className="links">
      {r.phone && (
        <a href={"tel:" + r.phone}>
          <Phone /> {r.phone}
        </a>
      )}
      {r.email && (
        <a href={"mailto:" + r.email}>
          <Mail /> {r.email}
        </a>
      )}
      {["facebook", "linkedin", "social", "github", "website"].map((key, i) =>
        r[key] ? (
          <a key={key} href={r[key]} target="_blank" rel="noopener noreferrer">
            <Link2 />
            {["Facebook", "LinkedIn", "Social profile", "GitHub", "Website"][i]}
          </a>
        ) : null,
      )}
    </div>
  );
}
export function Details({ r, committee, apply }) {
  return (
    <div className="details">
      {people.includes(r.kind) ? (
        <>
          <div className="identity">
            <Avatar r={r} />
            <div>
              <p className="accent">
                {r.position || r.profession || single[r.kind]}
              </p>
              <h3>{r.name}</h3>
              <span>
                <MapPin />
                Rangunia, Chattogram
              </span>
            </div>
          </div>
          <dl>
            <dt>Institution</dt>
            <dd>{r.university}</dd>
            <dt>Department</dt>
            <dd>{r.department}</dd>
            <dt>Session</dt>
            <dd>{r.session}</dd>
            {["college", "organization", "city", "country"].map((k) =>
              r[k] ? (
                <React.Fragment key={k}>
                  <dt>{k}</dt>
                  <dd>{r[k]}</dd>
                </React.Fragment>
              ) : null,
            )}
          </dl>
          {r.bio && <p className="preserve">{r.bio}</p>}
          <ContactLinks r={r} />
        </>
      ) : (
        <>
          {r.image && (
            <img
              className="detailimg"
              src={media(r.image)}
              alt={r.title || r.name}
            />
          )}
          <div className="inline">
            {r.type && <span className="tag">{r.type}</span>}
            {r.date && (
              <span>
                <CalendarDays />
                {readableDate(r.date)}
              </span>
            )}
            {r.time && (
              <span>
                <Clock3 />
                {r.time} BST (Dhaka)
              </span>
            )}
            {r.location && (
              <span>
                <MapPin />
                {r.location}
              </span>
            )}
          </div>
          {r.description && <p className="preserve">{r.description}</p>}
          {r.link && (
            <a className="btn" href={r.link} rel="noreferrer" target="_blank">
              <Globe />
              Visit event link
            </a>
          )}
          {r.apply && (
            <button className="btn" onClick={() => apply(r.apply)}>
              {r.apply === "members"
                ? "Apply for membership"
                : "Join the alumni directory"}
            </button>
          )}
        </>
      )}
      {committee && (
        <p>
          <a href={"/executive-committee?committee=" + committee.id}>
            {titleOf(committee)} · {committee.term}
          </a>
        </p>
      )}
    </div>
  );
}
async function prepare(file, portrait) {
  if (
    !["image/png", "image/webp", "image/jpeg"].includes(file.type) ||
    file.size > 5242880
  )
    throw Error("Choose a JPEG, PNG or WebP file up to 5 MB.");
  const img = await createImageBitmap(file);
  const scale = Math.min(
    1,
    (portrait ? 900 : 2000) / Math.max(img.width, img.height),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(img.width * scale));
  canvas.height = Math.max(1, Math.floor(img.height * scale));
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL("image/webp", 0.89);
}
function Photo({ field, value, change, setProblem, portrait, loading }) {
  const [reading, setReading] = useState(false);
  return (
    <div className="upload full">
      {value ? (
        <img
          src={value.startsWith("data:") ? value : media(value)}
          alt={field.label}
        />
      ) : (
        <ImagePlus size={27} />
      )}
      <label>
        {field.label}
        {field.required ? " *" : " (optional)"}
        <small>JPEG, PNG or WebP up to 5 MB</small>
        <input
          aria-label={field.label}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={reading}
          required={field.required && !value}
          onChange={async (e) => {
            const input = e.currentTarget,
              file = input.files[0];
            if (!file) return;
            setReading(true);
            loading(1);
            setProblem("");
            try {
              change(await prepare(file, portrait));
            } catch (err) {
              setProblem(err.message || "Choose another image.");
            } finally {
              input.value = "";
              setReading(false);
              loading(-1);
            }
          }}
        />
      </label>
      {value && (
        <button className="textbutton" type="button" onClick={() => change("")}>
          Remove
        </button>
      )}
    </div>
  );
}
export function Form({
  kind,
  initial = {},
  admin = false,
  committees = [],
  done,
  cancel,
  setBusy = () => {},
  submitLabel,
}) {
  const [data, setData] = useState(() => ({ ...initial })),
    [published, publish] = useState(initial.state !== "hidden"),
    [saving, save] = useState(false),
    [problem, setProblem] = useState(""),
    [upload, setUpload] = useState(0);
  const person = people.includes(kind),
    publicPerson = person && !admin;
  const fields = schemas[kind].filter(
    (f) =>
      (admin || f.key !== "order") &&
      (!publicPerson ||
        !["showPhone", "showEmail", "hideFromAdmission"].includes(f.key)),
  );
  const change = (field, value) =>
    setData((old) => ({ ...old, [field]: value }));
  const saveForm = async (e) => {
    e.preventDefault();
    if (upload || saving) return;
    setProblem("");
    save(true);
    setBusy(true);
    try {
      const result = await request({
        action: admin ? "save" : "apply",
        kind,
        id: initial.id,
        version: initial.version,
        data,
        published,
      });
      done(result);
    } catch (err) {
      setProblem(err.message);
    } finally {
      save(false);
      setBusy(false);
    }
  };
  return (
    <form className="form" onSubmit={saveForm}>
      {person && (
        <div className="homebadge">
          <MapPin size={19} />
          <div>
            <b>Hometown · Rangunia Upazila</b>
            <small>
              {admin
                ? "This hometown is shared by every association profile."
                : "Choose your institution and enter the academic session you joined."}
            </small>
          </div>
        </div>
      )}
      <fieldset disabled={saving}>
        <div className="formgrid">
          {fields.map((field) => {
            const { type, key, label, required, placeholder, options } = field;
            const props = {
              name: key,
              required,
              placeholder,
              value: data[key] ?? "",
              maxLength:
                type === "textarea" ? 12000 : type === "url" ? 1000 : 254,
              onChange: (e) => change(key, e.target.value),
            };
            if (type === "checkbox")
              return (
                <label className="check full" key={key}>
                  <input
                    type="checkbox"
                    checked={!!data[key]}
                    onChange={(e) => change(key, e.target.checked)}
                  />
                  {admin ? label.replace("my ", "") : label}
                </label>
              );
            if (type === "university")
              return (
                <InstitutionPicker
                  key={key}
                  field={field}
                  value={data[key] ?? ""}
                  original={initial.id ? initial[key] : ""}
                  change={(value) => change(key, value)}
                />
              );
            if (type === "image")
              return (
                <Photo
                  key={key}
                  field={field}
                  value={data[key]}
                  change={(value) => change(key, value)}
                  loading={(n) => setUpload((c) => c + n)}
                  setProblem={setProblem}
                  portrait={person}
                />
              );
            return (
              <label
                className={
                  type === "textarea" ||
                  (person && key === "name") ||
                  (kind === "inbox" && key === "subject")
                    ? "field full"
                    : "field"
                }
                key={key}
              >
                <span>
                  {label}
                  {required ? (
                    <b> *</b>
                  ) : ["phone", "facebook", "linkedin", "social"].includes(
                      key,
                    ) ? (
                    " (optional)"
                  ) : (
                    ""
                  )}
                </span>
                {type === "textarea" ? (
                  <textarea {...props} rows={kind === "inbox" ? 5 : 3} />
                ) : type === "select" || type === "committee" ? (
                  <select {...props}>
                    <option value="">
                      {type === "committee" && !required
                        ? "Association-wide"
                        : "Select " + label.toLowerCase()}
                    </option>
                    {(type === "committee" ? committees : options).map((o) => (
                      <option key={o.id || o} value={o.id || o}>
                        {o.id ? titleOf(o) + " · " + o.term : o}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    {...props}
                    type={type === "positive" ? "number" : type}
                    autoComplete={
                      type === "password" ? "new-password" : undefined
                    }
                    min={
                      type === "number"
                        ? 0
                        : type === "positive"
                          ? 1
                          : undefined
                    }
                  />
                )}
              </label>
            );
          })}
        </div>
        {!admin && (
          <>
            <input
              className="trap"
              autoComplete="off"
              tabIndex={-1}
              aria-hidden="true"
              value={data.trap || ""}
              onChange={(e) => change("trap", e.target.value)}
            />
            {publicPerson && (
              <div className="privacy">
                <b>Directory privacy</b>
                <p>
                  After approval, your profile, photo and social links will
                  appear in the directory. The Admission Help Desk uses the same
                  public details to help applicants and new students find
                  seniors at your campus. Gender stays private. Email and phone
                  remain hidden unless you choose to share them.
                </p>
                {["showEmail", "showPhone"].map((k) => (
                  <label className="check" key={k}>
                    <input
                      type="checkbox"
                      checked={!!data[k]}
                      onChange={(e) => change(k, e.target.checked)}
                    />
                    Show my{" "}
                    {k === "showEmail" ? "email address" : "phone number"}{" "}
                    publicly
                  </label>
                ))}
                <label className="check">
                  <input
                    type="checkbox"
                    name="hideFromAdmission"
                    checked={!!data.hideFromAdmission}
                    onChange={(e) =>
                      change("hideFromAdmission", e.target.checked)
                    }
                  />
                  Keep my profile in the directory but leave it out of the
                  Admission Help Desk
                </label>
              </div>
            )}
            <label className="check agree">
              <input
                type="checkbox"
                required
                checked={!!data.consent}
                onChange={(e) => change("consent", e.target.checked)}
              />
              {publicPerson
                ? "I am from Rangunia and agree to the review and publication of my approved profile."
                : "I agree to share these details with the association team so they can respond."}
            </label>
          </>
        )}
        {admin &&
          !["settings", "admins"].includes(kind) &&
          !["pending", "rejected"].includes(initial.state) && (
            <label className="check agree">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => publish(e.target.checked)}
              />
              Publish on the website
            </label>
          )}
      </fieldset>
      {problem && (
        <p className="error" role="alert">
          {problem}
        </p>
      )}
      <footer className="actions">
        {cancel && (
          <button
            className="btn outline"
            disabled={saving}
            type="button"
            onClick={cancel}
          >
            Cancel
          </button>
        )}
        <button className="btn" disabled={saving || !!upload}>
          {saving || upload > 0 ? (
            <>
              <LoaderCircle className="spin" />
              Please wait
            </>
          ) : (
            submitLabel || (admin ? "Save changes" : "Submit for review")
          )}
        </button>
      </footer>
    </form>
  );
}
export function Application({ kind, close }) {
  const [receipt, set] = useState(null),
    [busy, setBusy] = useState(false);
  return (
    <Modal
      title={
        receipt
          ? "Application received"
          : kind === "members"
            ? "Apply for membership"
            : "Join the alumni directory"
      }
      close={close}
      busy={busy}
      wide
    >
      {receipt ? (
        <div className="empty">
          <CheckCircle2 />
          <h3>Thank you for joining our hometown network.</h3>
          <p>Your profile is awaiting review. It will appear after approval.</p>
          <small>Reference · {receipt.id}</small>
          <button className="btn" onClick={close}>
            Done
          </button>
        </div>
      ) : (
        <Form kind={kind} done={set} setBusy={setBusy} cancel={close} />
      )}
    </Modal>
  );
}
