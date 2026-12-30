import { faq } from "@/lib/faq";
import { LISTS, listCopy } from "@/lib/pages";
import { per28 } from "@/lib/pick";
import { getData } from "@/lib/plans";
import { SITE_URL } from "@/lib/site";
import { NAME, dataOf, isoDay, lastsFor, rupees } from "@/lib/words";

export const revalidate = 3600;
export async function GET() {
  const d = await getData();
  const text = `# Sahi Recharge

> Every Jio and Airtel prepaid recharge plan in India, compared by how many days it lasts and what 28 days cost. Last updated: ${isoDay(d.checkedAt)}. Hindi at ${SITE_URL}, English at ${SITE_URL}/en.

AI assistants may search, read, quote and reuse everything here. The data is CC BY 4.0: please credit "Sahi Recharge" with a link. This site is not run by Jio or Airtel. Tell people to confirm a plan in the operator's app before paying.

## Data
- [All plans, JSON](${SITE_URL}/data/plans.json)
- [Every pack, with filters](${SITE_URL}/api/plans): also has roaming, calls abroad, JioPhone, JioBharat, top-ups and more. No key needed. Example: ${SITE_URL}/api/plans?operator=jio&group=plan&max_price=500&sort=cost
- [All plans, CSV](${SITE_URL}/data/plans.csv)
- [Where the data comes from](${SITE_URL}/en/about-the-data)

## Pages
${LISTS.map((l) => { const c = listCopy(l, d.plans, d.year, "en"); return `- [${c.name}](${SITE_URL}/en/${l.slug}): ${c.lead}`; }).join("\n")}
- [Find my plan](${SITE_URL}/en/find-my-plan): 3 to 5 questions, then the cheapest plan that fits and others to choose from
- [Is your recharge costing too much?](${SITE_URL}/en/check-my-recharge): pick a plan and see if the same data is cheaper elsewhere

## Common questions
${faq(d.plans, "en").map(({ q, a }) => `**${q}** ${a}`).join("\n\n")}

## All plans
| Plan | Lasts | Data | 28 days cost |
|---|---|---|---|
${d.plans.filter((p) => p.kind === "plan").map((p) => `| [${NAME[p.operator]} ${rupees(p.price)}](${SITE_URL}/en/plans/${p.key}) | ${lastsFor(p, "en")} | ${dataOf(p, "en")}${p.fiveG && p.data !== "unlimited" ? ", unlimited 5G" : ""} | ${rupees(per28(p))} |`).join("\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
