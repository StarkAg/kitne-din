import "server-only";
import { ConvexHttpClient } from "convex/browser";
import { unstable_cache } from "next/cache";
import { api } from "@/convex/_generated/api";
import type { Plan } from "@/convex/shape";
import { CREDIT } from "./open";
import { per28 } from "./pick";
import { SITE_URL } from "./site";
import { NAME, isoDay } from "./words";

/** One shape for every pack, whatever it is. Fields that make no sense for a pack are null. */
const fromPlan = (p: Plan) => ({
  id: p.key, operator: p.operator, price: p.price, group: p.kind === "plan" ? "plan" : "data-pack", name: `${NAME[p.operator]} ${p.price}`, validity: p.validity, days: p.days as number | null,
  data: p.data as string | null, gb: p.gb as number | null, extraGb: p.extraGb as number | null, sms: p.sms as string | null, fiveG: p.fiveG as boolean | null, apps: p.apps as string[] | null,
  costPer28Days: p.kind === "plan" ? Math.round(per28(p)) : null, where: p.where, note: p.note, details: [] as { name: string; value: string }[], url: `${SITE_URL}/en/${p.kind === "plan" ? `plans/${p.key}` : "data-packs"}` as string | null,
});
export type Row = ReturnType<typeof fromPlan>;

/** Convex is asked at most once an hour, however often the API is called. */
export const everything = unstable_cache(async () => {
  const url = process.env.CONVEX_URL;
  if (!url) throw new Error("CONVEX_URL is not set");
  const convex = new ConvexHttpClient(url), [{ plans, checks }, others] = await Promise.all([convex.query(api.plans.all, {}), convex.query(api.plans.others, {})]);
  const rows: Row[] = [...plans.map(fromPlan), ...others.map((p): Row => ({
    id: p.key, operator: p.operator, price: p.price, group: p.group, name: p.name, validity: p.validity, days: p.days || null,
    data: null, gb: null, extraGb: null, sms: null, fiveG: null, apps: null, costPer28Days: null, where: "", note: "", details: p.details, url: null,
  }))];
  return { rows: rows.sort((a, b) => a.price - b.price), checks };
}, ["everything"], { revalidate: 3600 });

const NUMBERS = { price: (r: Row) => r.price, min_price: (r: Row) => r.price, max_price: (r: Row) => r.price, min_days: (r: Row) => r.days, max_days: (r: Row) => r.days } as const;
const SORTS: Record<string, (r: Row) => number | null> = { price: (r) => r.price, days: (r) => r.days, cost: (r) => r.costPer28Days };
export const PARAMS = {
  operator: "jio or airtel", group: "one or more of the groups, separated by commas", price: "exact price in rupees", min_price: "rupees", max_price: "rupees", min_days: "days", max_days: "days",
  data: "none, total, daily or unlimited", five_g: "true for unlimited 5G only", q: "words to look for in the name and details", sort: "price (default), days or cost (28 day cost, cheapest first)", limit: "how many to return",
};

export async function answer(query: URLSearchParams): Promise<{ status: number; body: unknown }> {
  const { rows, checks } = await everything(), groups = Object.fromEntries([...new Set(rows.map((r) => r.group))].map((g) => [g, rows.filter((r) => r.group === g).length]));
  const fail = (error: string) => ({ status: 400, body: { error, parameters: PARAMS, groups } });
  const ALLOWED: Record<string, string[]> = { operator: ["jio", "airtel"], group: Object.keys(groups), data: ["none", "total", "daily", "unlimited"], five_g: ["true"], sort: Object.keys(SORTS) };
  const asked = [...query].map(([k, v]): [string, string] => [k.toLowerCase(), v.trim()]).filter(([, v]) => v);
  let list = rows, sort = "price", limit = Infinity;
  for (const [key, value] of asked) {
    if (!Object.hasOwn(PARAMS, key)) return fail(`Unknown parameter "${key.slice(0, 40)}"`);
    const words = value.toLowerCase().split(",").map((w) => w.trim()).filter(Boolean), wrong = ALLOWED[key] && words.find((w) => !ALLOWED[key].includes(w));
    if (wrong) return fail(`${key} cannot be "${wrong.slice(0, 40)}". Use ${ALLOWED[key].join(", ")}`);
    if (key in NUMBERS || key === "limit") {
      const n = Number(value);
      if (!Number.isFinite(n) || n < 0) return fail(`${key} must be a number`);
      if (key === "limit") { limit = Math.floor(n); continue; }
      const of = NUMBERS[key as keyof typeof NUMBERS];
      list = list.filter((r) => { const x = of(r); return x !== null && (key.startsWith("min") ? x >= n : key.startsWith("max") ? x <= n : x === n); });
    } else if (key === "sort") sort = words[0];
    else if (key === "five_g") list = list.filter((r) => r.fiveG);
    else if (key === "q") list = list.filter((r) => { const text = JSON.stringify([r.name, r.group, r.validity, r.apps, r.details, r.note]).toLowerCase(); return value.toLowerCase().split(/\s+/).every((w) => text.includes(w)); });
    else list = list.filter((r) => words.includes(String(r[key as "operator" | "group" | "data"])));
  }
  const of = SORTS[sort];
  list = [...list].sort((a, b) => (of(a) ?? Infinity) - (of(b) ?? Infinity) || a.price - b.price);
  return { status: 200, body: {
    name: "Every Jio and Airtel prepaid pack", licence: "CC BY 4.0", credit: CREDIT, currency: "INR",
    lastChecked: Object.fromEntries(checks.map((c) => [c.operator, isoDay(c.checkedAt)])),
    notIncluded: { airtelPricesWithoutConfirmedDetails: checks.flatMap((c) => c.unknown), airtelGroups: "Airtel's roaming, calls abroad and talktime packs are not covered yet" },
    parameters: PARAMS, groups, total: rows.length, count: Math.min(list.length, limit), plans: limit === Infinity ? list : list.slice(0, limit),
  } };
}
