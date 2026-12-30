import { gbPerDay, per28, usual, type Plan } from "./pick";

/** The questions, in the order they are asked. Somebody who wants no data, or very little, is not asked about 5G or apps. */
export const ANSWERS = {
  net: ["none", "little", "daily", "heavy"],
  fiveG: ["yes", "no"],
  days: ["month", "season", "year", "any"],
  sim: ["jio", "airtel", "both"],
  app: ["none", "hotstar", "netflix", "prime"],
} as const;
export type Ask = keyof typeof ANSWERS;
export type Answers = { [K in Ask]?: (typeof ANSWERS)[K][number] };
const ORDER = Object.keys(ANSWERS) as Ask[];
export const asks = (a: Answers): Ask[] => (a.net === "none" || a.net === "little" ? ["net", "days", "sim"] : ORDER);

const SPAN = { month: [28, 36], season: [50, 98], year: [330, 366], any: [0, 366] } as const;
const APPS = { hotstar: /hotstar/i, netflix: /netflix/i, prime: /prime/i } as const;
/** The app as the plan names it. Jio adds JioHotstar to most plans while an offer runs, which is written in the note. */
export function appIn(p: Plan, app: Answers["app"]) {
  if (!app || app === "none") return "";
  return p.apps.find((x) => APPS[app].test(x)) ?? (app === "hotstar" && APPS.hotstar.test(p.note) ? "JioHotstar Mobile" : "");
}

function fits(p: Plan, ask: Ask, a: Answers): boolean {
  if (ask === "sim") return !a.sim || a.sim === "both" || p.operator === a.sim;
  if (ask === "fiveG") return a.fiveG !== "yes" || p.fiveG;
  if (ask === "app") return !a.app || a.app === "none" || !!appIn(p, a.app);
  if (ask === "days") return !a.days || (p.days >= SPAN[a.days][0] && p.days <= SPAN[a.days][1]);
  if (a.net === "little") return p.data !== "none";
  if (a.net === "daily") return gbPerDay(p) >= 1.5;
  if (a.net === "heavy") return gbPerDay(p) >= 2.5 || (a.fiveG === "yes" && p.fiveG);
  return true;
}

export type Match = { plan: Plan; misses: Ask[] };
const cost = (p: Plan) => Math.round(per28(p));
const byCost = (a: Match, b: Match) => cost(a.plan) - cost(b.plan) || gbPerDay(b.plan) - gbPerDay(a.plan) || a.plan.price - b.plan.price;
const all = (plans: Plan[], a: Answers): Match[] => plans.filter(usual).map((plan) => ({ plan, misses: asks(a).filter((k) => !fits(plan, k, a)) }));

/** How many plans still fit the answers given so far. */
export const left = (plans: Plan[], a: Answers) => all(plans, a).filter((m) => m.misses.length === 0).length;
/** The least 28 days can cost with these answers, or null when nothing fits. */
export const least = (plans: Plan[], a: Answers) => all(plans, a).filter((m) => m.misses.length === 0).sort(byCost)[0]?.plan ?? null;

/** Giving up on an app or 5G hurts more than a different number of days. The SIM is never swapped. */
const PAIN: Record<Ask, number> = { net: 9, fiveG: 3, days: 1, sim: Infinity, app: 5 };
const pain = (m: Match, a: Answers) => {
  const span = a.days && SPAN[a.days], off = !span || !m.misses.includes("days") ? 0 : Math.abs(Math.log(m.plan.days / (m.plan.days < span[0] ? span[0] : span[1])));
  return m.misses.reduce((n, k) => n + PAIN[k], 0) + off;
};

export type Found = { best: Match; exact: boolean; others: Match[]; close: Match[] };
/** The cheapest plan that gives everything asked for, the others that do too, and ones that only last a different time. */
export function match(plans: Plan[], a: Answers): Found {
  const list = all(plans, a).filter((m) => !m.misses.includes("sim")), right = list.filter((m) => m.misses.length === 0).sort(byCost);
  if (right.length === 0) {
    const [best, ...rest] = list.sort((x, y) => pain(x, a) - pain(y, a) || byCost(x, y));
    return { best, exact: false, others: rest.slice(0, 6), close: [] };
  }
  // Paying far more than needed is not a choice worth listing. When little is left, plans of another length that cost about the same fill in.
  const [best, ...rest] = right, others = rest.filter((m) => cost(m.plan) <= cost(best.plan) * 1.6).slice(0, 6);
  const room = others.length < 3 ? 1.3 : 0.999;
  // Anyone happy with either SIM should see both.
  const other = !others.some((m) => m.plan.operator !== best.plan.operator) && rest.find((m) => m.plan.operator !== best.plan.operator);
  if (other) others.splice(Math.min(others.length, 5), 1, other);
  const close = list.filter((m) => m.misses.length === 1 && m.misses[0] === "days" && cost(m.plan) <= cost(best.plan) * room).sort(byCost).slice(0, 3);
  // Only one plan fits: show the nearest ones, each saying what it lacks.
  const only = others.length + close.length === 0;
  return { best, exact: true, others, close: only ? list.filter((m) => m.misses.length > 0).sort((x, y) => pain(x, a) - pain(y, a) || byCost(x, y)).slice(0, 5) : close };
}

export type Reason = "fiveG" | "apps" | "more" | "less" | "sim" | "upfront";
/** What a plan does better or worse than the best one, most useful first. */
export function reasons(p: Plan, best: Plan): Reason[] {
  const gb = gbPerDay(p) - gbPerDay(best), out: Reason[] = [];
  if (p.fiveG && !best.fiveG) out.push("fiveG");
  if (p.apps.some((x) => !best.apps.includes(x))) out.push("apps");
  if (gb > 0.2) out.push("more"); else if (gb < -0.2) out.push("less");
  if (p.price < best.price) out.push("upfront");
  if (p.operator !== best.operator) out.push("sim");
  return out.slice(0, 2);
}
