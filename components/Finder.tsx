"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ANSWERS, appIn, asks, least, left, match, reasons, type Answers, type Ask, type Match } from "@/lib/match";
import { per28, type Plan } from "@/lib/pick";
import { path, planPath, type Lang } from "@/lib/site";
import { NAME, OFFICIAL, T, dataOf, lastsFor, noteOf, rupees } from "@/lib/words";
import { Alone } from "./Fight";
import { Flip } from "./Flip";
import { Share } from "./Share";

/** Answers live in the address (#daily.yes.season.both.none), so the phone's back button goes back one question and a result can be sent. */
const write = (a: Answers) => asks(a).map((k) => a[k]).filter(Boolean).join(".");
function read(hash: string): Answers {
  let a: Answers = {};
  for (const value of hash.replace("#", "").split(".")) {
    const ask = asks(a).find((k) => !a[k]);
    if (!ask || !(ANSWERS[ask] as readonly string[]).includes(value)) break;
    a = { ...a, [ask]: value };
  }
  return a;
}

export function Finder({ plans, lang, site, checked }: { plans: Plan[]; lang: Lang; site: string; checked: string }) {
  const t = T[lang], f = t.find;
  const [answers, setAnswers] = useState<Answers>({});
  const [edit, setEdit] = useState<Ask | null>(null); // a question reopened from the result
  const title = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  const list = asks(answers), ask = edit ?? list.find((k) => !answers[k]) ?? null, step = ask ? list.indexOf(ask) : list.length;

  useEffect(() => {
    const load = () => { setEdit(null); setAnswers(read(location.hash)); };
    if (location.hash) load();
    addEventListener("popstate", load); addEventListener("hashchange", load);
    return () => { removeEventListener("popstate", load); removeEventListener("hashchange", load); };
  }, []);
  // A new question: start at its top, and let a screen reader say it.
  useEffect(() => { if (moved.current) { scrollTo(0, 0); title.current?.focus({ preventScroll: true }); } }, [ask]);

  function go(next: Answers) {
    moved.current = true; setEdit(null); setAnswers(next);
    history.pushState(null, "", write(next) ? `#${write(next)}` : location.pathname);
  }
  const back = () => { moved.current = true; if (edit) setEdit(null); else history.back(); };

  if (ask) {
    const before = Object.fromEntries(list.slice(0, step).map((k) => [k, answers[k]])) as Answers, n = left(plans, before), names = f.options[ask] as Record<string, string[]>;
    return (
      <div className="wrap split finder">
        <div>
          <h1 className="h">{f.h1}</h1>
          <p className="lead">{f.lead}</p>
          <p className="count"><b key={n}><Flip text={String(n)} /></b> <span>{f.left}</span></p>
        </div>
        <div className="quiz" key={ask}>
          <div className="steps"><span>{f.step(step + 1, list.length)}</span><i aria-hidden="true">{list.map((k, i) => <u key={k} className={i <= step ? "on" : undefined} />)}</i></div>
          <h2 className="h" ref={title} tabIndex={-1}>{f.ask[ask]}</h2>
          <ul className="options">{ANSWERS[ask].map((value) => {
            const low = ask === "app" ? least(plans, { ...before, app: value as Answers["app"] }) : null;
            return (
              <li key={value}><button type="button" aria-pressed={answers[ask] === value} onClick={() => go({ ...(edit ? answers : before), [ask]: value })}>
                <b>{names[value][0]}</b><span>{ask === "app" ? (low ? f.from(rupees(per28(low))) : f.noneHas) : names[value][1]}</span>
              </button></li>
            );
          })}</ul>
          {(step > 0 || edit) && <button type="button" className="textual" onClick={back}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>{f.back}</button>}
        </div>
      </div>
    );
  }

  const { best, exact, others, close } = match(plans, answers), p = best.plan, whose = OFFICIAL[p.operator];
  const gets: Record<Ask, string> = { net: dataOf(p, lang), fiveG: p.fiveG ? t.unlimited : t.none, days: lastsFor(p, lang), sim: NAME[p.operator], app: appIn(p, answers.app) || (answers.app === "none" ? p.apps.join(", ") : "") || t.none };
  const wanted = (k: Ask) => (f.options[k] as Record<string, string[]>)[answers[k]!][0];
  const why = ({ plan, misses }: Match) => [...new Set([
    // With an exact best plan, the days column already says how the second list differs.
    ...misses.filter((k) => !exact || k !== "days").map((k) => (k === "days" ? f.only(lastsFor(plan, lang)) : k === "app" ? f.noApp(wanted("app")) : k === "net" ? f.less : f.no5g)),
    ...reasons(plan, p).map((r) => (r === "apps" ? f.with(plan.apps.filter((x) => !p.apps.includes(x)).slice(0, 2).join(", ")) : r === "upfront" ? f.upfront(rupees(p.price - plan.price)) : r === "sim" ? f.sim(NAME[plan.operator]) : r === "more" ? f.more_ : f[r])),
  ])].slice(0, 2).join(", ");
  const table = (name: string, rows: Match[]) => rows.length > 0 && (
    <section className="band"><div className="wrap">
      <h2 className="h">{name}</h2>
      <table className="plans choices">
        <thead><tr><th scope="col">{t.cols.plan}</th><th scope="col">{t.cols.days}</th><th scope="col">{t.cols.data}</th><th scope="col" className="num">{t.cols.cost}</th></tr></thead>
        <tbody>{rows.map((m) => (
          <tr key={m.plan.key}>
            <th scope="row"><Link href={planPath(lang, m.plan.key)}><small className={m.plan.operator}>{NAME[m.plan.operator]}</small>{rupees(m.plan.price)}</Link></th>
            <td className="days">{lastsFor(m.plan, lang)}</td>
            <td>{dataOf(m.plan, lang)}{why(m) && <small>{why(m)}</small>}</td>
            <td className="num"><span>{rupees(per28(m.plan))}</span></td>
          </tr>
        ))}</tbody>
      </table>
    </div></section>
  );
  const tag = exact ? t.cheapestTag : f.nearest;
  return (
    <div className="found">
      <div className="wrap"><h1 className="h" ref={title} tabIndex={-1}>{exact ? f.best : f.near}</h1></div>
      <Alone plan={p} lang={lang} over={`${lastsFor(p, lang)}, ${dataOf(p, lang)}`} text={tag} win={exact} />
      <table className="rows wrap wants">
        <thead><tr><th scope="col">{f.asked}</th><td /><th scope="col">{f.gets}</th></tr></thead>
        <tbody>
          {list.map((k) => (
            <tr key={k}>
              <td><button type="button" onClick={() => setEdit((moved.current = true, k))} aria-label={`${f.names[k]}: ${wanted(k)}. ${f.change}`}>{wanted(k)}</button></td>
              <th scope="row">{f.names[k]}</th>
              <td className={best.misses.includes(k) ? "miss" : undefined}><svg viewBox="0 0 24 24" role="img" aria-label={best.misses.includes(k) ? f.missed : f.met}><path d={best.misses.includes(k) ? "M6 6l12 12M18 6L6 18" : "M5 12l5 5 9-10"} /></svg>{gets[k]}</td>
            </tr>
          ))}
          <tr><td>{f.cheap}</td><th scope="row">{t.cols.cost}</th><td>{rupees(per28(p))}</td></tr>
        </tbody>
      </table>
      <div className="wrap acts">
        <a className="button go" href={whose.buy} target="_blank" rel="noopener">{t.buy(whose.host)}</a>
        <Share label={t.send} saved={t.saved} text={`${f.mine}: ${NAME[p.operator]} ${rupees(p.price)}, ${lastsFor(p, lang)}, ${dataOf(p, lang)}.`}
          card={{ title: f.mine, sub: [`${f.names.net}: ${wanted("net")}`, answers.days !== "any" && wanted("days"), answers.app && answers.app !== "none" && wanted("app")].filter(Boolean).join(", "), sides: [{ who: p.operator, name: NAME[p.operator], big: rupees(p.price), tag, win: exact, line: `${lastsFor(p, lang)}, ${dataOf(p, lang)}` }], url: `${site}${path(lang, "/find-my-plan")}`, brand: t.brand }} />
        <p className="fine">{p.note && <><b>{t.note}:</b> {noteOf(p.note, lang)} </>}<Link href={planPath(lang, p.key)}>{f.more(`${NAME[p.operator]} ${rupees(p.price)}`)}</Link>. {checked}.</p>
      </div>
      {table(exact ? f.others : f.nearby, others)}
      {table(close.every((m) => m.misses.join() === "days") ? f.close : f.nearby, close)}
      <div className="wrap again"><button type="button" className="button" onClick={() => go({})}>{f.again}</button></div>
    </div>
  );
}
