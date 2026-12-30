import type { CSSProperties } from "react";

/**
 * A number on scoreboard cards. Three old cards fall away over each digit when it appears, so give it a new `key` to flip again.
 * The old digits live in data attributes: search engines, screen readers and copy-paste only ever get the real number.
 */
export function Flip({ text }: { text: string }) {
  let n = -1;
  return <>{[...text].map((c, i) => {
    if (!/\d/.test(c)) return <span key={i}>{c}</span>;
    n++;
    return (
      <span key={i} className="digit" style={{ "--i": n } as CSSProperties}>
        {c}{[1, 2, 3].map((back) => <i key={back} aria-hidden="true" data-n={(+c + 10 - back) % 10} style={{ "--k": 3 - back } as CSSProperties} />)}
      </span>
    );
  })}</>;
}
