import { asJson } from "@/lib/open";
import { getData } from "@/lib/plans";

export const revalidate = 3600;
export const GET = async () => new Response(JSON.stringify(asJson(await getData()), null, 1), { headers: { "Content-Type": "application/json; charset=utf-8" } });
