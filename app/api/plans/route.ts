import { answer } from "@/lib/api";

/** Every pack, with filters: /api/plans?operator=jio&max_days=30&sort=cost. No key, open to any site. */
export async function GET(request: Request) {
  const { status, body } = await answer(new URL(request.url).searchParams);
  return Response.json(body, { status, headers: { "Cache-Control": status === 200 ? "public, max-age=3600" : "no-store" } });
}
