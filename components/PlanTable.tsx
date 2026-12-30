"use client";
import Link from "next/link";
import { useState } from "react";
import { gbPerDay, per28, type Plan, type Sim } from "@/lib/pick";
import { planPath, type Lang } from "@/lib/site";
import { NAME, T, dataOf, lastsFor, noteOf, rupees } from "@/lib/words";
import { Boxes, Select } from "./Select";

type Sort = "cost" | "price" | "days" | "data";
const ORDER: Record<Sort, (a: Plan, b: Plan) => number> = {
  cost: (a, b) => per28(a) - per28(b),
  price: (a, b) => a.price - b.price,
  days: (a, b) => b.days - a.days || a.price - b.price,
  data: (a, b) => (gbPerDay(b) === gbPerDay(a) ? a.price - b.price : gbPerDay(b) - gbPerDay(a)),
};

export function PlanTable({ plans, lang, caption }: { plans: Plan[]; lang: Lang; caption: string }) {
  const t = T[lang], packs = plans.some((p) => p.kind === "addon");
  const mixed = plans.some((p) => p.operator === "jio") && plans.some((p) => p.operator === "airtel");
  const [sort, setSort] = useState<Sort>(packs ? "price" : "cost");
  const [sim, setSim] = useState<Sim>("both");
  const sorts = (Object.entries(t.sorts) as [Sort, string][]).filter(([k]) => !packs || k !== "cost");
  const rows = plans.filter((p) => sim === "both" || p.operator === sim).sort(ORDER[sort]);
  const low = Math.min(...rows.map((p) => Math.round(per28(p))));
  return (
    <>
      <div className="tools">
        {mixed && <Boxes label={t.sim} value={sim} onChange={setSim} options={[["both", t.both], ["jio", "Jio"], ["airtel", "Airtel"]]} />}
        <Select label={t.sort} value={sort} onChange={(v) => setSort(v as Sort)} options={sorts.map(([value, name]) => ({ value, name }))} />
      </div>
      <table className={packs ? "plans packs" : "plans"}>
        <caption>{caption}</caption>
        <thead><tr><th scope="col">{t.cols.plan}</th><th scope="col">{t.cols.days}</th><th scope="col">{t.cols.data}</th>{!packs && <th scope="col" className="num">{t.cols.cost}</th>}</tr></thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.key}>
              <th scope="row">{p.kind === "plan" ? <Link href={planPath(lang, p.key)}><small className={p.operator}>{NAME[p.operator]}</small>{rupees(p.price)}</Link> : <span><small className={p.operator}>{NAME[p.operator]}</small>{rupees(p.price)}</span>}</th>
              <td className="days">{lastsFor(p, lang)}</td>
              <td>{dataOf(p, lang)}{p.fiveG && p.data !== "unlimited" && <small>{lang === "hi" ? "5G अनलिमिटेड" : "5G unlimited"}</small>}{p.apps.length > 0 && <small>{p.apps.slice(0, 2).join(", ")}{p.apps.length > 2 && ` +${p.apps.length - 2}`}</small>}{packs && p.note && <small>{noteOf(p.note, lang)}</small>}</td>
              {!packs && <td className="num"><span className={Math.round(per28(p)) === low ? "low" : undefined}>{rupees(per28(p))}</span></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
