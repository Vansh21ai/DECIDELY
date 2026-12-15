import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useClickOutside } from "../hooks.js";

/* ============================================================
   Icon
   ============================================================ */

const PATHS = {
  shield: <path d="M12 3l7 3v6c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6l7-3z" />,
  chart: <path d="M4 19h16M7 16V9m5 7V5m5 11v-6" />,
  umbrella: <path d="M12 4a8 8 0 018 8H4a8 8 0 018-8zm0 8v6a2 2 0 004 0" />,
  landmark: <path d="M4 20h16M5 20v-8m4 8v-8m5 8v-8m4 8v-8M3 12l9-6 9 6" />,
  logout: <path d="M15 17l5-5-5-5m5 5H9m1-8H6a2 2 0 00-2 2v9a2 2 0 002 2h4" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  chevron: <path d="M6 9l6 6 6-6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  external: (
    <path d="M14 5h5v5m0-5l-8 8M18 14v4a1 1 0 01-1 1H6a1 1 0 01-1-1V7a1 1 0 011-1h4" />
  ),
  arrow: <path d="M5 12h13m0 0l-5-5m5 5l-5 5" />,
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14" rx="2" />
      <path d="M4 10h16M9 3.5v4m6-4v4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5m0-8.2h.01" />
    </>
  ),
};

export function Icon({ name, className }) {
  const path = PATHS[name] || PATHS.info;
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className || "icon"}
    >
      {path}
    </svg>
  );
}

/* ============================================================
   Modal
   ============================================================ */

/**
 * Modal — accessible dialog rendered in a portal.
 * Closes on Escape or backdrop click, locks page scroll while open,
 * moves focus into the dialog and returns it to the opener on close.
 */
export function Modal({ open, title, onClose, children, footer, width = 480 }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dialog = dialogRef.current;
    const firstField = dialog && dialog.querySelector("input, select, textarea, button:not(.modal__close)");
    (firstField || dialog).focus();

    function onKey(event) {
      if (event.key === "Escape") closeRef.current();
      if (event.key === "Tab" && dialog) {
        const nodes = dialog.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      if (opener && opener.focus) opener.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={dialogRef}
        tabIndex={-1}
        style={{ maxWidth: width }}
      >
        <div className="modal__head">
          <h3>{title}</h3>
          <button type="button" className="modal__close" aria-label="Close dialog" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal__body">{children}</div>
        {footer ? <div className="modal__foot">{footer}</div> : null}
      </div>
    </div>,
    document.body
  );
}

/* ============================================================
   Dropdown
   ============================================================ */

/**
 * Dropdown — a custom listbox (button + menu) used for filters and sorting.
 * Closes on outside click / Escape and supports ArrowUp / ArrowDown / Enter.
 */
export function Dropdown({ label, options, value, onChange, align = "left" }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const ref = useClickOutside(() => setOpen(false), open);

  const selected = options.find((o) => o.id === value) || options[0];

  function toggle() {
    if (!open) setActive(Math.max(0, options.findIndex((o) => o.id === value)));
    setOpen((o) => !o);
  }

  function choose(option) {
    onChange(option.id);
    setOpen(false);
  }

  function onKeyDown(event) {
    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      toggle();
      return;
    }
    if (!open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (i + 1) % options.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (i - 1 + options.length) % options.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(options[active]);
    }
  }

  return (
    <div className="dropdown" ref={ref} onKeyDown={onKeyDown}>
      <button
        type="button"
        className="dropdown__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={toggle}
      >
        <span className="dropdown__label">{label}</span>
        <span className="dropdown__value">{selected.label}</span>
        <Icon name="chevron" className={`icon nav__caret ${open ? "nav__caret--open" : ""}`} />
      </button>
      {open ? (
        <ul id={listId} className={`dropdown__menu dropdown__menu--${align}`} role="listbox" aria-label={label}>
          {options.map((o, i) => (
            <li
              key={o.id}
              role="option"
              aria-selected={o.id === value}
              className={`dropdown__option ${i === active ? "dropdown__option--active" : ""} ${
                o.id === value ? "dropdown__option--selected" : ""
              }`}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(o)}
            >
              {o.label}
              {o.id === value ? <Icon name="check" /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ============================================================
   Fields
   ============================================================ */

/** Wrapper that gives every field the same label, hint and error layout. */
function FieldShell({ id, label, hint, error, required, children }) {
  return (
    <div className={`field ${error ? "field--error" : ""}`}>
      {label ? (
        <label className="field__label" htmlFor={id}>
          {label}
          {required ? <span className="field__req" aria-hidden="true"> *</span> : null}
        </label>
      ) : null}
      {children}
      {hint && !error ? <p className="field__hint">{hint}</p> : null}
      {error ? (
        <p className="field__error" id={`${id}-err`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({ label, hint, error, required, type = "text", ...rest }) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required}>
      <input
        id={id}
        type={type}
        className="field__input"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : undefined}
        {...rest}
      />
    </FieldShell>
  );
}

export function SelectField({ label, hint, error, required, options, placeholder = "Select…", ...rest }) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required}>
      <select
        id={id}
        className="region__select"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : undefined}
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

/** Single-choice question rendered as clickable option cards. */
export function RadioGroup({ label, hint, error, required, name, options, value, onChange }) {
  const id = useId();
  return (
    <fieldset className={`choice ${error ? "choice--error" : ""}`} aria-describedby={error ? `${id}-err` : undefined}>
      <legend>
        {label}
        {required ? <span className="field__req" aria-hidden="true"> *</span> : null}
      </legend>
      {hint ? <p className="field__hint">{hint}</p> : null}
      <div className="choice__options">
        {options.map((o) => (
          <label key={o.value} className={`choice__option ${value === o.value ? "choice__option--on" : ""}`}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>
              {o.label}
              {o.note ? <small>{o.note}</small> : null}
            </span>
          </label>
        ))}
      </div>
      {error ? (
        <p className="field__error" id={`${id}-err`}>
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

/** Multi-choice question; `value` is an array of selected option values. */
export function CheckboxGroup({ label, hint, error, required, options, value, onChange }) {
  const id = useId();
  function toggle(v) {
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  }
  return (
    <fieldset className={`choice ${error ? "choice--error" : ""}`} aria-describedby={error ? `${id}-err` : undefined}>
      <legend>
        {label}
        {required ? <span className="field__req" aria-hidden="true"> *</span> : null}
      </legend>
      {hint ? <p className="field__hint">{hint}</p> : null}
      <div className="choice__options">
        {options.map((o) => (
          <label key={o.value} className={`choice__option ${value.includes(o.value) ? "choice__option--on" : ""}`}>
            <input type="checkbox" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      {error ? (
        <p className="field__error" id={`${id}-err`}>
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

/* ============================================================
   Pagination
   ============================================================ */

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="btn btn--ghost btn--sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span className="pagination__info">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        className="btn btn--ghost btn--sm"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}

/* ============================================================
   StatCard
   ============================================================ */

/**
 * StatCard — one summary tile (label, big value, small note).
 *   tone: "blue" | "gold" | "green" | "red"  (colours the left bar and icon)
 */
export function StatCard({ label, value, note, icon, tone = "blue" }) {
  return (
    <article className={`stat stat--${tone}`}>
      <div className="stat__top">
        <span className="stat__label">{label}</span>
        {icon ? (
          <span className="stat__icon" aria-hidden="true">
            <Icon name={icon} />
          </span>
        ) : null}
      </div>
      <p className="stat__value">{value}</p>
      {note ? <p className="stat__note">{note}</p> : null}
    </article>
  );
}

/* ============================================================
   States
   ============================================================ */

export function Spinner({ label = "Loading…" }) {
  return (
    <div className="state state--loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function SkeletonRows({ count = 4 }) {
  return (
    <div className="skeleton-list" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div className="skeleton" key={i} />
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state state--error" role="alert">
      <Icon name="info" />
      <p>{message || "Something went wrong."}</p>
      {onRetry ? (
        <button type="button" className="btn btn--ghost btn--sm" onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="state state--empty">
      <h4>{title}</h4>
      {text ? <p>{text}</p> : null}
      {action}
    </div>
  );
}

/* ============================================================
   Glossary
   ============================================================ */

const TERMS = [
  ["Returns", "How much your money may grow in a year. Market-linked returns can also fall."],
  ["Risk", "How likely the value is to go down."],
  ["Lock-in", "How long you must wait before you can take the money out."],
  ["NAV", "The price of one unit of a mutual fund."],
];

/** Tap-to-open explanations. Works on touch screens, unlike hover tooltips. */
export function Glossary() {
  return (
    <details className="glossary">
      <summary>New to investing? What these words mean</summary>
      <dl>
        {TERMS.map(([term, meaning]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

/* ============================================================
   Tabs
   ============================================================ */

/**
 * Tabs — controlled tab list with arrow-key navigation.
 *   <Tabs tabs={[{id, label, count?}]} value={id} onChange={setId} />
 * Render the matching panel yourself and give it id={`${base}-panel`} if you need aria wiring.
 */
export function Tabs({ tabs, value, onChange, label = "Sections" }) {
  const base = useId();

  function onKeyDown(event, index) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const dir = event.key === "ArrowRight" ? 1 : -1;
    const next = tabs[(index + dir + tabs.length) % tabs.length];
    onChange(next.id);
    const el = document.getElementById(`${base}-${next.id}`);
    if (el) el.focus();
  }

  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((tab, i) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            id={`${base}-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            className={`tabs__tab ${active ? "tabs__tab--active" : ""}`}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {tab.label}
            {tab.count !== undefined ? <span className="tabs__count">{tab.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
