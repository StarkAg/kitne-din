"use client";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

export type Choice = { value: string; name: string; detail?: string };

/** Dropdown in the site's own style. A bare <select> opens the phone's grey pop-up. */
export function Select({ label, options, value, onChange }: { label: string; options: Choice[]; value: string; onChange: (value: string) => void }) {
  const id = useId(), box = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const chosen = options.findIndex((o) => o.value === value);
  const last = options.length - 1;

  // iPhones do not focus a tapped button, so a blur alone would leave the list open.
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => { if (open) (list.current?.children[active] as HTMLElement | undefined)?.scrollIntoView({ block: "nearest" }); }, [open, active]);

  const show = () => { setActive(Math.max(0, chosen)); setOpen(true); };
  const pick = (o?: Choice) => { setOpen(false); if (o && o.value !== value) onChange(o.value); };
  function keys(e: KeyboardEvent) {
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      if (!open) return show();
      setActive(e.key === "ArrowDown" ? Math.min(last, active + 1) : e.key === "ArrowUp" ? Math.max(0, active - 1) : e.key === "Home" ? 0 : last);
    } else if (open && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(options[active]); }
    else if (e.key === "Escape") setOpen(false);
  }
  return (
    <div className="picker" ref={box}>
      <span className="label" id={`${id}-label`}>{label}</span>
      <button type="button" id={id} className="select" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${id}-label ${id}`}
        aria-controls={`${id}-list`} aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={(e) => { e.currentTarget.focus(); if (open) setOpen(false); else show(); }} onKeyDown={keys} onBlur={() => setOpen(false)}>
        <span><b>{options[chosen]?.name}</b>{options[chosen]?.detail && <em>{options[chosen].detail}</em>}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <ul id={`${id}-list`} className="menu" role="listbox" aria-labelledby={`${id}-label`} ref={list} onMouseDown={(e) => e.preventDefault()}>
          {options.map((o, i) => (
            <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={i === chosen} className={i === active ? "active" : undefined} onClick={() => pick(o)}>
              <span><b>{o.name}</b>{o.detail && <em>{o.detail}</em>}</span>
              {i === chosen && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A row of equal choices, always on one line. */
export function Boxes<V extends string>({ label, options, value, onChange }: { label: string; options: [V, string][]; value: V; onChange: (v: V) => void }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <span className="label" id={id}>{label}</span>
      <div className="boxes" style={{ "--n": options.length, "--at": options.findIndex(([v]) => v === value) } as CSSProperties}>
        {options.map(([v, name]) => <button key={v} type="button" className="box" aria-pressed={v === value} onClick={() => onChange(v)}>{name}</button>)}
      </div>
    </div>
  );
}
