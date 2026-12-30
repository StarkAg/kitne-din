"use client";
import Link from "next/link";
import { useState } from "react";
import { duel, type Length, type Net, type Plan } from "@/lib/pick";
import { FIND } from "@/lib/pages";
import { path, type Lang } from "@/lib/site";
import { NAME, T, lastsFor, rupees } from "@/lib/words";
import { Fight, tags } from "./Fight";
import { Boxes } from "./Select";
import { Share } from "./Share";

export function Picker({ plans, lang, checked, site }: { plans: Plan[]; lang: Lang; checked: string; site: string }) {
  const t = T[lang];
  const [length, setLength] = useState<Length>("three");
  const [net, setNet] = useState<Net>("5g");
  const { jio, airtel, off } = duel(plans, length, net);
  const need = `${t.nets[net]}, ${t.lengths[length]}`, both = tags(jio, airtel, lang);
  const say = (p: Plan, i: number) => `${NAME[p.operator]} ${rupees(p.price)}, ${lastsFor(p, lang)} (${both[i].text})`;
  return (
    <section className="hero">
      <div className="wrap ask">
        <h1>{t.h1}</h1>
        <p className="lead">{t.sub}</p>
        <Boxes label={t.length} value={length} onChange={setLength} options={Object.entries(t.lengths) as [Length, string][]} />
        <Boxes label={t.net} value={net} onChange={setNet} options={Object.entries(t.nets) as [Net, string][]} />
      </div>
      <div aria-live="polite">
        <Fight a={jio} b={airtel} lang={lang} />
        {off.length > 0 && <p className="wrap fine near">{t.near(off.map((o) => NAME[o]).join(lang === "hi" ? " और " : " and "), t.lengths[length])}</p>}
      </div>
      <div className="wrap acts">
        <Link className="button go" href={path(lang, `/${FIND}`)}>{t.find.go}</Link>
        <Share label={t.send} saved={t.saved} text={`${t.who}\n${need}:\n${say(jio, 0)}\n${say(airtel, 1)}`}
          card={{ title: t.who, sub: need, sides: [jio, airtel].map((p, i) => ({ who: p.operator, name: NAME[p.operator], big: rupees(p.price), tag: both[i].text, win: both[i].win, line: lastsFor(p, lang) })), url: `${site}${path(lang)}`, brand: t.brand }} />
        <p className="fine">{checked}</p>
      </div>
    </section>
  );
}
