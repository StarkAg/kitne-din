import type { Operator, Plan } from "@/convex/shape";

export type { Operator, Plan };
export type Sim = "both" | Operator;
export type Length = "month" | "two" | "three" | "year";
export type Net = "none" | "little" | "daily" | "5g";

/** Cost of 28 days. The only fair way to compare plans of different lengths. */
export const per28 = (p: Plan) => (p.price / p.days) * 28;
export const perYear = (p: Plan) => (p.price / p.days) * 365;
export const cheapest = (list: Plan[]) => [...list].sort((a, b) => per28(a) - per28(b));

/** GB a day, averaged over the plan. */
export const gbPerDay = (p: Plan) =>
  p.data === "none" ? 0 : p.data === "unlimited" ? Infinity : p.data === "daily" ? p.gb + p.extraGb / p.days : p.gb / Math.max(1, p.days);

/** Shortest and longest that still counts, and what was really asked for. */
const LENGTHS: Record<Length, [number, number, number]> = { month: [28, 31, 28], two: [50, 72, 60], three: [84, 84, 84], year: [330, 366, 365] };
const NETS: Record<Net, (p: Plan) => boolean> = {
  none: (p) => p.data === "none",
  little: (p) => p.data === "total",
  daily: (p) => p.data === "daily" && p.gb === 1.5,
  "5g": (p) => p.fiveG && (p.data === "unlimited" || (p.data === "daily" && p.gb >= 2)),
};
const ORDER: Net[] = ["none", "little", "daily", "5g"];

/** Sold across India and short enough to plan around. */
export const usual = (p: Plan) => p.kind === "plan" && !p.where && p.days <= 366;

/** One company's best plan for a need. With no exact match: more internet for the same time if it costs about the same, else the nearest length. */
function closest(mine: Plan[], length: Length, net: Net): { plan: Plan; exact: boolean } {
  const [from, to, want] = LENGTHS[length], lasts = (p: Plan) => p.days >= from && p.days <= to;
  const right = cheapest(mine.filter((p) => lasts(p) && NETS[net](p)))[0];
  if (right) return { plan: right, exact: true };
  const more = ORDER.slice(ORDER.indexOf(net) + 1), off = (p: Plan) => Math.abs(Math.log(p.days / want));
  const bigger = cheapest(mine.filter((p) => lasts(p) && more.some((n) => NETS[n](p))))[0];
  const other = cheapest(mine.filter(NETS[net])).sort((a, b) => off(a) - off(b))[0];
  return { plan: bigger && (!other || per28(bigger) <= per28(other) * 1.15) ? bigger : other ?? cheapest(mine)[0], exact: false };
}

export function duel(plans: Plan[], length: Length, net: Net) {
  const [jio, airtel] = (["jio", "airtel"] as const).map((who) => closest(plans.filter((p) => usual(p) && p.operator === who), length, net));
  return { jio: jio.plan, airtel: airtel.plan, off: [!jio.exact && "jio", !airtel.exact && "airtel"].filter(Boolean) as Operator[] };
}

/** The plan on the other network that is most like this one. */
export function rival(plans: Plan[], p: Plan) {
  const gb = (x: Plan) => Math.min(5, gbPerDay(x));
  const far = (x: Plan) => Math.abs(Math.log(x.days / p.days)) * 2 + Math.abs(gb(x) - gb(p)) + (x.data === p.data ? 0 : 1) + (x.fiveG === p.fiveG ? 0 : 0.5);
  return plans.filter((x) => usual(x) && x.operator !== p.operator).sort((a, b) => far(a) - far(b) || per28(a) - per28(b))[0];
}

/** Which of two plans is cheaper. The same number of days: by price. Otherwise by what 28 days cost. */
export function against(a: Plan, b: Plan) {
  const sameDays = a.days === b.days;
  const gap = sameDays ? a.price - b.price : Math.round(per28(a)) - Math.round(per28(b));
  return { sameDays, gap: Math.abs(gap), winner: gap === 0 ? null : gap < 0 ? a : b };
}

/** True when `a` gives at least what `b` gives, leaving apps aside. */
const covers = (a: Plan, b: Plan) => gbPerDay(a) >= gbPerDay(b) * 0.95 && (a.fiveG || !b.fiveG) && (b.data !== "daily" || a.data !== "total");

export type Verdict = {
  level: "best" | "bit" | "lot";
  better: Plan | null;
  same: Plan | null; // the cheapest on the same SIM, when the best one is on the other
  extra: number; // rupees a year paid over the better plan
  lose: string[]; // apps the better plan does not have
};

export function judge(plans: Plan[], mine: Plan): Verdict {
  const cheaper = cheapest(plans.filter((p) => usual(p) && p.key !== mine.key && covers(p, mine) && per28(p) < per28(mine) - 1));
  const better = cheaper[0] ?? null;
  if (!better) return { level: "best", better: null, same: null, extra: 0, lose: [] };
  const extra = Math.round(perYear(mine) - perYear(better));
  const same = better.operator === mine.operator ? null : cheaper.find((p) => p.operator === mine.operator) ?? null;
  return { level: extra >= 400 ? "lot" : "bit", better, same, extra, lose: mine.apps.filter((a) => !better.apps.includes(a)) };
}

export type Pair = { id: string; jio: Plan; airtel: Plan; winner: Operator | null };

/** The same need on both networks. A row is dropped if either side stops selling a match. */
export function pairs(plans: Plan[]): Pair[] {
  const month = (p: Plan) => p.days >= 28 && p.days <= 30, season = (p: Plan) => p.days === 84, year = (p: Plan) => p.days >= 330;
  const daily = (gb: number) => (p: Plan) => p.data === "daily" && p.gb === gb;
  const rows: [string, (p: Plan) => boolean][] = [
    ["calls-month", (p) => month(p) && p.data === "none"],
    ["calls-season", (p) => season(p) && p.data === "none"],
    ["calls-year", (p) => year(p) && p.data === "none"],
    ["little-month", (p) => p.days === 28 && p.data === "total"],
    ["1.5-season", (p) => season(p) && daily(1.5)(p)],
    ["2-month", (p) => month(p) && daily(2)(p) && p.fiveG],
    ["2-season", (p) => season(p) && daily(2)(p) && p.fiveG],
    ["daily-year", (p) => year(p) && p.data === "daily" && p.fiveG],
    ["unlimited-year", (p) => year(p) && p.data === "unlimited"],
  ];
  return rows.flatMap(([id, test]) => {
    const best = (who: Operator) => cheapest(plans.filter((p) => usual(p) && p.operator === who && test(p)))[0];
    const jio = best("jio"), airtel = best("airtel");
    if (!jio || !airtel) return [];
    return [{ id, jio, airtel, winner: against(jio, airtel).winner?.operator ?? null }];
  });
}
