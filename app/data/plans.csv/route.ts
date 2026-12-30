import { asCsv } from "@/lib/open";
import { getData } from "@/lib/plans";

export const revalidate = 3600;
export const GET = async () => new Response(asCsv(await getData()), { headers: { "Content-Type": "text/csv; charset=utf-8" } });
