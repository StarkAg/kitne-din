import { query } from "./_generated/server";

const strip = <T extends { _id: unknown; _creationTime: unknown }>({ _id, _creationTime, ...rest }: T) => rest;

/** Everything the site shows, in one read. About a hundred small rows. */
export const all = query({
  args: {},
  handler: async (ctx) => {
    const [plans, checks, changes] = await Promise.all([
      ctx.db.query("plans").take(400),
      ctx.db.query("checks").take(2),
      ctx.db.query("changes").withIndex("by_at").order("desc").take(20),
    ]);
    return { plans: plans.map(strip).sort((a, b) => a.price - b.price), checks: checks.map(strip), changes: changes.map(strip) };
  },
});

/** The packs the site does not show: roaming, calls abroad, JioPhone and the rest. Only the open API reads these. */
export const others = query({
  args: {},
  handler: async (ctx) => (await ctx.db.query("packs").take(600)).map(strip).sort((a, b) => a.price - b.price),
});
