"use client";
import { useState } from "react";
import { judge, type Plan } from "@/lib/pick";
import { path, type Lang } from "@/lib/site";
import { NAME, T, dataOf, lastsFor, rupees } from "@/lib/words";
import { Alone, Fight, tags } from "./Fight";
import { Select } from "./Select";
import { Share } from "./Share";

export function Checker({ plans, lang, site, heading = "h2" }: { plans: Plan[]; lang: Lang; site: string; heading?: "h1" | "h2" }) {
  const t = T[lang], H = heading;
  const mine = plans.filter((p) => p.kind === "plan" && p.days <= 366);
  const [key, setKey] = useState(() => (mine.find((p) => p.key === "airtel-349") ?? mine[0]).key);
  const plan = mine.find((p) => p.key === key)!;
  const v = judge(plans, plan), line = v.better ? t.extra(rupees(v.extra)) : t.bestP;
  const side = (p: Plan, tag: { text: string; win: boolean }) => ({ who: p.operator, name: NAME[p.operator], big: rupees(p.price), tag: tag.text, win: tag.win, line: lastsFor(p, lang) });
  const sides = v.better ? tags(plan, v.better, lang).map((tag, i) => side(i ? v.better! : plan, tag)) : [side(plan, { text: t.cheapestTag, win: true })];
  return (
    <div className="checker">
      <div className="wrap split">
        <div>
          <H className="h">{t.checkH}</H>
          <p className="lead">{t.checkP}</p>
          <Select label={t.myPlan} value={key} onChange={setKey}
            options={mine.map((p) => ({ value: p.key, name: `${NAME[p.operator]} ${rupees(p.price)}`, detail: `${lastsFor(p, lang)}, ${dataOf(p, lang)}` }))} />
        </div>
        <div className="verdict" aria-live="polite">
          <strong key={key}>{t.verdict[v.level]}</strong>
          <p>{line}</p>
        </div>
      </div>
      {v.better ? <Fight a={plan} b={v.better} lang={lang} over={[t.yours, t.take]} /> : <Alone plan={plan} lang={lang} over={t.yours} text={t.cheapestTag} />}
      <div className="wrap acts">
        <Share label={t.send} saved={t.saved} text={`${NAME[plan.operator]} ${rupees(plan.price)}: ${t.verdict[v.level]} ${line}`} card={{ title: t.verdict[v.level], sub: line, sides, url: `${site}${path(lang, "/check-my-recharge")}`, brand: t.brand }} />
        {v.better && (
          <p className="fine">{v.better.price > plan.price && t.upfront(rupees(v.better.price))} {v.lose.length > 0 && t.lose(v.lose.join(", "))} {v.same && t.same(NAME[v.same.operator], rupees(v.same.price), lastsFor(v.same, lang))}</p>
        )}
      </div>
    </div>
  );
}
