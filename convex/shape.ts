import { v, type Infer } from "convex/values";

export const operator = v.union(v.literal("jio"), v.literal("airtel"));

export const planFields = {
  operator,
  key: v.string(), // "jio-448": operator and price, unique
  price: v.number(),
  kind: v.union(v.literal("plan"), v.literal("addon")), // an add-on is data only and needs a running plan
  days: v.number(), // for sums; a calendar month counts as 30, a one-hour pack as 0
  validity: v.string(), // what the operator says: "28 days", "1 month"
  data: v.union(v.literal("none"), v.literal("total"), v.literal("daily"), v.literal("unlimited")),
  gb: v.number(), // per day when data is "daily", for the whole plan when "total"
  extraGb: v.number(), // one-time extra on top of a daily allowance
  sms: v.string(),
  fiveG: v.boolean(), // unlimited 5G included
  apps: v.array(v.string()),
  note: v.string(),
  where: v.string(), // states, when not sold everywhere
};
export const plan = v.object(planFields);
export type Plan = Infer<typeof plan>;
/** Everything else an operator sells: roaming, calls abroad, JioPhone, top-ups. Kept as the operator words it, for the API only. */
export const packFields = {
  operator,
  key: v.string(), // "jio-1033703": operator and its own pack id, unique
  price: v.number(),
  group: v.string(), // "roaming", "jiophone"; see GROUPS in jio.ts
  name: v.string(), // the heading the operator lists it under
  validity: v.string(),
  days: v.number(), // 0 when it has no days of its own
  details: v.array(v.object({ name: v.string(), value: v.string() })),
};
export const pack = v.object(packFields);
export type Pack = Infer<typeof pack>;
export type Operator = Plan["operator"];
