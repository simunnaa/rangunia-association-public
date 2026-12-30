import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { findInstitutions, officialName } from "../lib/institutions.js";

const groups = [
  ["", "All"],
  ["university", "Universities"],
  ["medical", "Medical colleges"],
];
const prompt =
  "Select a public university or government medical college from the list.";

export default function InstitutionPicker({ field, value, change, original }) {
  const id = useId();
  const input = useRef(null);
  const panel = useRef(null);
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("");
  const [active, highlight] = useState(-1);
  const [edited, edit] = useState(false);
  const [invalid, warn] = useState(false);
  const previous = useRef(value);
  const selected = officialName(value);
  const valid = !!selected || (!!original && original === value);
  const matches = open
    ? findInstitutions(edited || !valid ? value : "", type)
    : [];
  const current = matches[active];
  const message = value && !valid ? prompt : "";

  useEffect(() => {
    input.current.setCustomValidity(message);
  }, [message]);
  useEffect(() => {
    if (!open) return;
    if (active < 0) panel.current.scrollTop = 0;
    else panel.current.children[active]?.scrollIntoView?.({ block: "nearest" });
  }, [open, active, type, edited]);

  // Keep the options reachable when the keyboard reduces the phone viewport.
  useEffect(() => {
    if (!open) return;
    const dialog = input.current.closest("dialog");
    if (!dialog) return;
    const viewport = window.visualViewport;
    function reveal() {
      if (!panel.current) return;
      const limit = Math.min(
        dialog.getBoundingClientRect().bottom,
        viewport ? viewport.offsetTop + viewport.height : window.innerHeight,
      );
      const menuBottom =
        panel.current.parentElement.getBoundingClientRect().bottom;
      const headerBottom =
        dialog.querySelector(".modaltop")?.getBoundingClientRect().bottom || 0;
      const room =
        input.current.getBoundingClientRect().top - headerBottom - 12;
      dialog.scrollTop += Math.max(0, Math.min(room, menuBottom - limit + 10));
    }
    reveal();
    viewport?.addEventListener("resize", reveal);
    return () => viewport?.removeEventListener("resize", reveal);
  }, [open]);

  function show() {
    if (open) return;
    previous.current = value;
    setType("");
    highlight(-1);
    edit(false);
    setOpen(true);
    if (valid) input.current.select();
  }
  function close() {
    setOpen(false);
    highlight(-1);
  }
  function choose(name) {
    change(name);
    previous.current = name;
    edit(false);
    warn(false);
    input.current.focus({ preventScroll: true });
    close();
  }
  function search(text) {
    if (!open) show();
    edit(true);
    change(text);
    highlight(-1);
    warn(false);
  }
  function keyboard(e) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      choose(previous.current);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        show();
        return;
      }
      if (!matches.length) return;
      highlight(
        e.key === "ArrowDown"
          ? Math.min(active + 1, matches.length - 1)
          : active < 0
            ? matches.length - 1
            : Math.max(active - 1, 0),
      );
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (current) choose(current.name);
      else if (selected && matches.some((row) => row.name === selected))
        choose(selected);
      else if (matches.length === 1) choose(matches[0].name);
      else if (matches.length) highlight(0);
    }
  }

  return (
    <div
      className="field full institution"
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget)) return;
        if (selected && edited) change(selected);
        warn(!!message);
        close();
      }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape" && e.target !== input.current)
          keyboard(e);
      }}
    >
      <label htmlFor={id}>
        {field.label}
        {field.required && <b> *</b>}
      </label>
      <div className="institution-input">
        <Search size={18} aria-hidden="true" />
        {!open && valid && (
          <span className="institution-value" aria-hidden="true">
            {selected || value}
          </span>
        )}
        <input
          ref={input}
          id={id}
          type="text"
          role="combobox"
          name={field.key}
          required={field.required}
          value={value}
          placeholder={field.placeholder}
          maxLength={254}
          autoComplete="off"
          spellCheck={false}
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={open ? id + "-options" : undefined}
          aria-activedescendant={current ? id + "-" + active : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? id + "-error" : undefined}
          onFocus={show}
          onClick={show}
          onKeyDown={keyboard}
          onChange={(e) => search(e.target.value)}
          onInvalid={() => warn(true)}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={
            value
              ? "Clear institution"
              : open
                ? "Close list"
                : "Show institutions"
          }
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (value) {
              input.current.focus();
              search("");
            } else if (open) close();
            else {
              input.current.focus();
              show();
            }
          }}
        >
          {value ? <X size={18} /> : <ChevronDown size={18} />}
        </button>
        {open && (
          <div className="institution-menu">
            <div
              className="institution-tabs"
              role="group"
              aria-label="Institution type"
            >
              {groups.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={type === key}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setType(key);
                    highlight(-1);
                    input.current.focus({ preventScroll: true });
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div
              className="institution-list"
              ref={panel}
              id={id + "-options"}
              role="listbox"
              aria-label="Institutions in Bangladesh"
            >
              {matches.map((row, i) => (
                <div
                  key={row.name}
                  role="option"
                  id={id + "-" + i}
                  aria-selected={row.name === selected}
                  className={active === i ? "active" : ""}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(row.name)}
                >
                  <span>{row.name}</span>
                  {row.name === selected ? (
                    <Check size={17} aria-hidden="true" />
                  ) : (
                    row.short && <small>{row.short}</small>
                  )}
                </div>
              ))}
            </div>
            <div role="status" className="institution-total">
              {matches.length
                ? matches.length +
                  " " +
                  (matches.length === 1 ? "institution" : "institutions")
                : type
                  ? "No matches. Try All or another spelling."
                  : "No matches. Try a name, city or abbreviation."}
            </div>
          </div>
        )}
      </div>
      {invalid && (
        <small id={id + "-error"} role="alert">
          {prompt}
        </small>
      )}
    </div>
  );
}
