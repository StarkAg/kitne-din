import Link from "next/link";
import { against, per28, type Plan } from "@/lib/pick";
import { planPath, type Lang } from "@/lib/site";
import { Flip } from "./Flip";
import { NAME, T, dataOf, lastsFor, rupees, smsOf } from "@/lib/words";

/** What each half says about its price: [left, right]. The yellow tag only ever goes on the cheaper one. */
export function tags(a: Plan, b: Plan, lang: Lang) {
  const t = T[lang], { winner, gap, sameDays } = against(a, b);
  if (!winner) return [{ text: t.equal, win: false }, { text: t.equal, win: false }];
  const cheap = { text: sameDays ? t.cheaper(rupees(gap)) : t.cheaper28(rupees(gap)), win: true }, dear = { text: t.dearer, win: false };
  return winner === a ? [cheap, dear] : [dear, cheap];
}

function Side({ plan, lang, tag, over }: { plan: Plan; lang: Lang; tag: { text: string; win: boolean }; over?: string }) {
  return (
    <Link className={`side ${plan.operator}`} href={planPath(lang, plan.key)}>
      {over && <small>{over}</small>}
      <span className="who">{NAME[plan.operator]}</span>
      <strong key={plan.key} className={plan.price >= 1000 ? "long" : undefined}><Flip text={rupees(plan.price)} /></strong>
      <em key={plan.key + tag.text} className={[tag.win && "win", tag.text.length > 12 && "long"].filter(Boolean).join(" ") || undefined}>{tag.text}</em>
    </Link>
  );
}

/** Two plans face to face, then the same facts for both, line by line. */
export function Fight({ a, b, lang, over }: { a: Plan; b: Plan; lang: Lang; over?: [string, string] }) {
  const t = T[lang], [left, right] = tags(a, b, lang);
  const sms = (p: Plan) => smsOf(p, lang).replace(" SMS", "") || t.none;
  const rows: [string, (p: Plan) => string][] = [
    [t.cols.days, (p) => lastsFor(p, lang)], [t.net, (p) => dataOf(p, lang)], ["5G", (p) => (p.fiveG ? t.unlimited : t.none)],
    [t.calls, () => t.allFree], ["SMS", sms], [t.cols.cost, (p) => rupees(per28(p))],
  ];
  if (a.apps.length + b.apps.length > 0) rows.push([t.apps, (p) => p.apps.join(", ") || t.none]);
  return (
    <>
      <div className={a.operator === b.operator ? "fight twins" : "fight"}>
        <Side plan={a} lang={lang} tag={left} over={over?.[0]} />
        <Side plan={b} lang={lang} tag={right} over={over?.[1]} />
      </div>
      <table className="rows wrap">
        <thead className="unseen"><tr><th scope="col">{NAME[a.operator]} {rupees(a.price)}</th><td /><th scope="col">{NAME[b.operator]} {rupees(b.price)}</th></tr></thead>
        <tbody>{rows.map(([name, of]) => <tr key={name}><td key={`a ${of(a)}`}>{of(a)}</td><th key="name" scope="row">{name}</th><td key={`b ${of(b)}`}>{of(b)}</td></tr>)}</tbody>
      </table>
    </>
  );
}

export const Alone = ({ plan, lang, over, text, win = true }: { plan: Plan; lang: Lang; over: string; text: string; win?: boolean }) =>
  <div className="fight alone"><Side plan={plan} lang={lang} tag={{ text, win }} over={over} /></div>;
