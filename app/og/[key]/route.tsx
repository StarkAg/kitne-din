import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { against, per28, rival, type Plan } from "@/lib/pick";
import { getData } from "@/lib/plans";
import { NAME, dataOf, rupees } from "@/lib/words";

export const revalidate = 3600;
export const dynamicParams = true;
export const generateStaticParams = () => [];

const asset = (name: string) => readFile(join(process.cwd(), "assets", name));
/** Width and height sit at a fixed place in every PNG. */
const lettering = (png: Buffer, tall: number) => ({ src: `data:image/png;base64,${png.toString("base64")}`, height: tall, width: Math.round((png.readUInt32BE(16) / png.readUInt32BE(20)) * tall) });

/** Share picture for one plan, next to the other company's closest one. */
export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) {
  const [, lang, key] = (await params).key.match(/^(hi|en)-(.+)\.png$/) ?? [];
  const { plans } = await getData(), plan = plans.find((p) => p.key === key && p.kind === "plan");
  if (!plan) return new Response("Not found", { status: 404 });
  const [font, cheaper, brand] = await Promise.all(["Khand-Latin.ttf", "cheaper.png", "brand.png"].map(asset));
  const other = rival(plans, plan), sides = plan.operator === "jio" ? [plan, other] : [other, plan];
  const { winner, gap, sameDays } = against(sides[0], sides[1]);
  const side = (p: Plan) => (
    <div key={p.key} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 600, height: 510, paddingTop: 22, color: "#fff", backgroundColor: p.operator === "jio" ? "#1238C9" : "#D6002A" }}>
      <div style={{ display: "flex", fontSize: 64, lineHeight: 1.1 }}>{NAME[p.operator]}</div>
      <div style={{ display: "flex", fontSize: p.price >= 1000 ? 196 : 230, height: 206, lineHeight: 1, alignItems: "center", letterSpacing: -4 }}>{rupees(p.price)}</div>
      <div style={{ display: "flex", fontSize: 40, lineHeight: 1.1, marginTop: 4 }}>{`${p.days >= 1000 ? "3 years" : p.validity}, ${dataOf(p, "en")}`}</div>
      {p === winner && (
        <div style={{ display: "flex", alignItems: "center", height: 84, marginTop: 24, padding: "8px 26px 0", borderRadius: 8, fontSize: 56, color: "#14151A", backgroundColor: "#FFD91A" }}>
          <div style={{ display: "flex", marginRight: 14 }}>{rupees(gap)}</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {lang === "hi" ? <img alt="" {...lettering(cheaper, 76)} /> : <div style={{ display: "flex" }}>cheaper</div>}
        </div>
      )}
    </div>
  );
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", width: 1200, height: 630, backgroundColor: "#fff", color: "#14151A", fontFamily: "Khand" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 120, padding: "0 48px" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {lang === "hi" ? <img alt="" {...lettering(brand, 96)} /> : <div style={{ display: "flex", fontSize: 68, paddingTop: 12 }}>Sahi Recharge</div>}
        <div style={{ display: "flex", fontSize: 40, paddingTop: 10 }}>{sameDays ? "" : `28 days: ${rupees(per28(sides[0]))} / ${rupees(per28(sides[1]))}`}</div>
      </div>
      <div style={{ display: "flex" }}>{sides.map(side)}</div>
    </div>,
    { width: 1200, height: 630, fonts: [{ name: "Khand", data: font, weight: 700 }], headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
  );
}
