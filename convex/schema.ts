import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { operator, packFields, planFields } from "./shape";

export default defineSchema({
  plans: defineTable(planFields).index("by_operator", ["operator"]),
  packs: defineTable(packFields).index("by_operator", ["operator"]),
  // One row per operator: when its official page was last read, and how that went.
  checks: defineTable({
    operator,
    checkedAt: v.number(), // last time it worked; this is the "last updated" date
    triedAt: v.number(),
    problem: v.string(), // empty when the last try worked
    count: v.number(),
    unknown: v.array(v.number()), // prices the operator lists that we have no confirmed details for
  }).index("by_operator", ["operator"]),
  changes: defineTable({ at: v.number(), operator, text: v.string() }).index("by_at", ["at"]),
});
