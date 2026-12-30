import "server-only";
import { ConvexHttpClient } from "convex/browser";
import { cache } from "react";
import { api } from "@/convex/_generated/api";

/** Everything the site shows. Pages are rebuilt hourly, so the weekly check appears by itself. */
export const getData = cache(async () => {
  const url = process.env.CONVEX_URL;
  if (!url) throw new Error("CONVEX_URL is not set");
  const data = await new ConvexHttpClient(url).query(api.plans.all, {});
  // The older of the two checks: the site is only as fresh as its older half.
  const checkedAt = Math.min(...data.checks.map((c) => c.checkedAt));
  return { ...data, checkedAt, year: new Date(checkedAt + 19_800_000).getUTCFullYear() };
});
export type Data = Awaited<ReturnType<typeof getData>>;
