"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Adds `seen` once the list has scrolled into view, so its numbers flip while someone is looking. */
export function Seen({ className, children }: { className: string; children: ReactNode }) {
  const box = useRef<HTMLDListElement>(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); eye.disconnect(); } }, { threshold: 0.6 });
    eye.observe(box.current!);
    return () => eye.disconnect();
  }, []);
  return <dl ref={box} className={seen ? `${className} seen` : className}>{children}</dl>;
}
