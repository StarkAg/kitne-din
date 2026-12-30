import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction, internalMutation } from "./_generated/server";
import { AIRTEL, AIRTEL_URL, OFF_LIST, parseAirtelPrices } from "./airtel";
import { JIO_URL, parseJio } from "./jio";
import { operator, pack, plan, type Operator, type Pack, type Plan } from "./shape";

const NAME = { jio: "Jio", airtel: "Airtel" };
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const gives = (p: Plan) => [p.validity, p.data, p.gb, p.extraGb, p.sms].join("|");

async function read(url: string): Promise<Response> {
  const res = await fetch(url, { headers: { Accept: "application/json, text/html" }, signal: AbortSignal.timeout(40_000) });
  if (!res.ok) throw new Error(`answered ${res.status}`);
  return res;
}

const readers: Record<Operator, () => Promise<{ plans: Plan[]; packs: Pack[]; unknown: number[] }>> = {
  async jio() {
    const { plans, packs } = parseJio(await (await read(JIO_URL)).json());
    // Fewer than this means the page changed shape, not that Jio dropped its plans. Keep the old list.
    if (plans.filter((p) => p.kind === "plan").length < 25) throw new Error(`only ${plans.length} plans could be read`);
    return { plans, packs, unknown: [] };
  },
  async airtel() {
    const listed = parseAirtelPrices(await (await read(AIRTEL_URL)).text());
    if (listed.length < 15) throw new Error(`only ${listed.length} prices could be read`);
    const plans = AIRTEL.filter((p) => p.kind === "addon" || OFF_LIST.includes(p.price) || listed.includes(p.price));
    return { plans, packs: [], unknown: listed.filter((n) => !AIRTEL.some((p) => p.price === n)) };
  },
};

/** Reads both operators' official pages. A page that cannot be read leaves its plans and its date as they were. */
export const run = internalAction({
  args: {},
  returns: v.array(v.string()),
  handler: async (ctx) => {
    const said: string[] = [];
    for (const who of ["jio", "airtel"] as const) {
      try {
        const got = await readers[who]();
        const changed: number = await ctx.runMutation(internal.sync.save, { operator: who, ...got });
        said.push(`${who}: ${got.plans.length} plans, ${got.packs.length} other packs, ${changed} changes`);
      } catch (e) {
        const problem = e instanceof Error ? e.message : String(e);
        await ctx.runMutation(internal.sync.failed, { operator: who, problem });
        said.push(`${who}: failed, ${problem}`);
        console.error(`${who} check failed: ${problem}`);
      }
    }
    return said;
  },
});

export const save = internalMutation({
  args: { operator, plans: v.array(plan), packs: v.array(pack), unknown: v.array(v.number()) },
  returns: v.number(),
  handler: async (ctx, { operator: who, plans, packs, unknown }) => {
    const now = Date.now();
    const old = await ctx.db.query("plans").withIndex("by_operator", (q) => q.eq("operator", who)).collect();
    const before = new Map(old.map((p) => [p.key, p]));
    const texts: string[] = [];
    for (const p of plans) {
      const was = before.get(p.key);
      before.delete(p.key);
      if (!was) { await ctx.db.insert("plans", p); texts.push(`${NAME[who]} ${rupees(p.price)} added, ${p.validity}.`); continue; }
      if (gives(was) !== gives(p)) texts.push(`${NAME[who]} ${rupees(p.price)} now gives something different.`);
      await ctx.db.replace("plans", was._id, p);
    }
    for (const gone of before.values()) {
      await ctx.db.delete("plans", gone._id);
      texts.push(`${NAME[who]} ${rupees(gone.price)} is no longer listed.`);
    }
    const others = new Map((await ctx.db.query("packs").withIndex("by_operator", (q) => q.eq("operator", who)).collect()).map((p) => [p.key, p]));
    for (const p of packs) {
      const was = others.get(p.key);
      others.delete(p.key);
      if (was) await ctx.db.replace("packs", was._id, p); else await ctx.db.insert("packs", p);
    }
    for (const gone of others.values()) await ctx.db.delete("packs", gone._id);
    const check = await ctx.db.query("checks").withIndex("by_operator", (q) => q.eq("operator", who)).unique();
    for (const n of unknown) if (check && !check.unknown.includes(n)) texts.push(`Airtel now lists ${rupees(n)}. Details not confirmed yet.`);
    if (old.length > 0) for (const text of texts) await ctx.db.insert("changes", { at: now, operator: who, text }); // the first fill is not news
    const next = { operator: who, checkedAt: now, triedAt: now, problem: "", count: plans.length, unknown };
    if (check) await ctx.db.replace("checks", check._id, next); else await ctx.db.insert("checks", next);
    return old.length > 0 ? texts.length : 0;
  },
});

export const failed = internalMutation({
  args: { operator, problem: v.string() },
  returns: v.null(),
  handler: async (ctx, { operator: who, problem }) => {
    const check = await ctx.db.query("checks").withIndex("by_operator", (q) => q.eq("operator", who)).unique();
    if (check) await ctx.db.patch("checks", check._id, { triedAt: Date.now(), problem });
    return null;
  },
});
