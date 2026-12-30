"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type Tick = { href: string; who: string; name: string; text: string };

/** Prices running past like a stock ticker. It stops on hover, on focus, on the button and off screen. */
export function Ticker({ items, label, stop, go }: { items: Tick[]; label: string; stop: string; go: string }) {
  const box = useRef<HTMLElement>(null), [paused, setPaused] = useState(false), [away, setAway] = useState(false);
  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    eye.observe(box.current!);
    return () => eye.disconnect();
  }, []);
  const row = (copy: boolean) => (
    <ul aria-hidden={copy || undefined} inert={copy}>
      {items.map((x) => <li key={x.href}><Link href={x.href} prefetch={false}><b className={x.who}>{x.name}</b>{x.text}</Link></li>)}
    </ul>
  );
  return (
    <section ref={box} className={paused || away ? "ticker dark still" : "ticker dark"} aria-label={label}>
      <div className="lane"><div className="run">{row(false)}{row(true)}</div></div>
      <button type="button" aria-label={paused ? go : stop} onClick={() => setPaused(!paused)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paused ? "M8 5l11 7-11 7z" : "M7 5h3v14H7zM14 5h3v14h-3z"} /></svg>
      </button>
    </section>
  );
}
