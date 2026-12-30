import type { Plan } from "@/convex/shape";
import { per28 } from "./pick";
import type { Data } from "./plans";
import { SITE_URL } from "./site";
import { NAME, isoDay } from "./words";

const FIELDS = ["operator", "price", "kind", "validity", "days", "data", "gb", "extraGb", "sms", "fiveG", "apps", "costPer28Days", "where", "note", "url"] as const;
const row = (p: Plan) => ({
  operator: NAME[p.operator], price: p.price, kind: p.kind, validity: p.validity, days: p.days, data: p.data, gb: p.gb, extraGb: p.extraGb, sms: p.sms, fiveG: p.fiveG, apps: p.apps,
  costPer28Days: p.kind === "plan" ? Math.round(per28(p)) : null, where: p.where, note: p.note, url: p.kind === "plan" ? `${SITE_URL}/en/plans/${p.key}` : `${SITE_URL}/en/data-packs`,
});
export const CREDIT = `Sahi Recharge, ${SITE_URL}`;
export const asJson = (d: Data) => ({
  name: "Jio and Airtel prepaid recharge plans", licence: "CC BY 4.0", credit: CREDIT, currency: "INR", lastChecked: isoDay(d.checkedAt),
  checks: d.checks.map((c) => ({ operator: NAME[c.operator], lastChecked: isoDay(c.checkedAt), pricesWithoutConfirmedDetails: c.unknown })),
  fields: {
    kind: "plan works on its own; addon is data only and needs a running plan", days: "a calendar month counts as 30", data: "none, total (gb for the whole plan), daily (gb each day) or unlimited",
    extraGb: "one-time data on top of the daily amount", fiveG: "unlimited 5G on a 5G phone", costPer28Days: "price / days * 28, rounded", where: "set when a plan is not sold in every state",
  },
  plans: d.plans.map(row),
});
const cell = (v: unknown) => { const s = Array.isArray(v) ? v.join("; ") : String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
export const asCsv = (d: Data) => [FIELDS.join(","), ...d.plans.map(row).map((r) => FIELDS.map((f) => cell(r[f])).join(","))].join("\n") + "\n";
