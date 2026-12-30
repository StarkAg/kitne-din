// Turns jio.com's public plan catalogue into our rows.
import type { Pack, Plan } from "./shape";

export const JIO_URL = "https://www.jio.com/api/jio-mdmdata-service/mdmdata/recharge/plans?productType=MOBILITY&billingType=1";

type Raw = {
  amount?: string; id?: string;
  misc?: { details?: { header?: string; value?: string }[]; subscriptions?: { title?: string }[]; star?: string[]; notes?: string[] };
  primeData?: { offerBenefits1?: string };
};
type Catalogue = { planCategories?: { type?: string; subCategories?: { type?: string; plans?: Raw[] }[] }[] };

// Not for an ordinary smartphone SIM: roaming, calls abroad, JioBharat and JioPhone, JioLink, music, talktime.
const SKIP = /roaming|isd|flight|wi-fi|top-up|jiolink|feature phone|saavn pro|bsnl|matching number|jio prime|gulf/i;
// Where each skipped pack goes. The first match wins, so the narrow names come first.
const GROUPS: [RegExp, string][] = [
  [/bsnl/i, "bsnl-roaming"], [/wi-fi calling to india/i, "wifi-calling"], [/flight/i, "in-flight"], [/roaming/i, "roaming"], [/isd/i, "calls-abroad"], [/feature phone plan|jiobharat/i, "jiobharat"],
  [/feature phone/i, "jiophone"], [/jiolink/i, "jiolink"], [/top-up/i, "top-up"], [/saavn/i, "music"], [/5g upgrade/i, "5g-upgrade"], [/gaming/i, "gaming"], [/ott/i, "ott"], [/matching number/i, "number"], [/jio prime/i, "membership"],
];
const NAMES: Record<string, string> = { JioTv: "JioTV", JioCloud: "JioAICloud", "Sony LIV": "SonyLIV", "ZEE 5": "ZEE5", "Netflix(Mobile)": "Netflix Mobile", "Netflix(Basic)": "Netflix Basic", "Prime Video Mobile": "Prime Video Mobile", Swiggy: "Swiggy One Lite" };
const BASIC = new Set(["JioTV", "JioAICloud"]); // on almost every plan, so they tell nobody anything

function validity(text: string): { days: number; validity: string } | null {
  if (/calendar month/i.test(text)) return { days: 30, validity: "1 month" };
  const sum = /^(\d+)\s*\+\s*(\d+)\s*days/i.exec(text.trim()); // JioLink: "84 + 14 days"
  if (sum) return { days: Number(sum[1]) + Number(sum[2]), validity: text.trim() };
  const m = /^(\d+)\s*(hour|day|month|year)/i.exec(text.trim());
  if (!m) return null;
  const n = Number(m[1]);
  const unit = m[2].toLowerCase();
  const days = unit === "hour" ? 0 : n * ({ day: 1, month: 30, year: 365 }[unit] ?? 1);
  return { days, validity: `${n} ${unit}${n === 1 ? "" : "s"}` };
}

/** Smartphone plans and data packs for the site, and every other pack for the API. Together they are the whole catalogue. */
export function parseJio(json: unknown): { plans: Plan[]; packs: Pack[] } {
  const out = new Map<string, Plan>(), used = new Set<string | undefined>();
  for (const category of (json as Catalogue).planCategories ?? []) {
    for (const sub of category.subCategories ?? []) {
      if (SKIP.test(`${category.type} ${sub.type}`)) continue;
      for (const raw of sub.plans ?? []) {
        const price = Number(raw.amount);
        const key = `jio-${price}`;
        if (!price || out.has(key)) continue;
        const get = (re: RegExp) => raw.misc?.details?.find((d) => re.test(d.header ?? ""))?.value?.trim() ?? "";
        const life = validity(get(/^(pack|data) validity/i));
        if (!life) continue; // "Active plan" upgrades have no days of their own
        const calls = /unlimited/i.test(get(/^voice/i));
        const speed = get(/^(total )?data at high speed/i);
        const total = get(/^total data$/i);
        const five = /unlimited/i.test(get(/^5g data/i)) || /5g/i.test(raw.primeData?.offerBenefits1 ?? "");
        const daily = /([\d.]+)\s*GB\s*\/\s*day(?:\s*\+\s*([\d.]+)\s*GB)?/i.exec(speed);
        const flat = /([\d.]+)\s*(GB|MB)/i.exec(speed || total);
        const unlimited = /unlimited/i.test(total) || (/unlimited/i.test(get(/^5g data/i)) && !speed);
        const data: Plan["data"] = unlimited ? "unlimited" : daily ? "daily" : flat ? "total" : "none";
        if (!calls && data === "none") continue;
        if (!calls && flat && /mb/i.test(flat[2])) continue; // game passes with a token 10 MB, not data packs
        const said = [...(raw.misc?.star ?? []), ...(raw.misc?.notes ?? [])].join(" ");
        const night = /12:00 AM/i.test(total) ? "Midnight to 5 am only." : "";
        const talktime = get(/^talktime/i).replace(/[^\d.]/g, "");
        const fiveOnly = unlimited && /^\s*$/.test(total) ? "5G phones in 5G areas only." : "";
        used.add(raw.id);
        out.set(key, {
          operator: "jio", key, price, kind: calls ? "plan" : "addon", ...life, data,
          gb: data === "daily" ? Number(daily![1]) : data === "total" ? Number(flat![1])  : 0,
          extraGb: data === "daily" ? Number(daily![2] ?? 0) : 0,
          sms: calls ? get(/^sms/i).replace(/\s*SMS\s*\/\s*day/i, " a day").replace(/^(\d+)$/, (n) => Number(n).toLocaleString("en-IN")) : "",
          fiveG: five,
          apps: [...new Set((raw.misc?.subscriptions ?? []).map((s) => NAMES[s.title ?? ""] ?? s.title ?? "").filter((s) => s && !BASIC.has(s)))].slice(0, 6),
          note: [night, fiveOnly, talktime && `Includes ₹${talktime} talktime.`, /JioHotstar: Mobile/.test(said) && "JioHotstar Mobile is included while Jio's offer runs."].filter(Boolean).join(" "),
          where: "",
        });
      }
    }
  }
  const rest = new Map<string, Pack>();
  for (const category of (json as Catalogue).planCategories ?? []) for (const sub of category.subCategories ?? []) for (const raw of sub.plans ?? []) {
    const price = Number(raw.amount);
    if (!price || !raw.id || used.has(raw.id) || rest.has(raw.id)) continue;
    const details = (raw.misc?.details ?? []).map((d) => ({ name: (d.header ?? "").replace(/\*/g, "").trim(), value: (d.value ?? "").replace(/\s+/g, " ").trim() })).filter((d) => d.name && d.value);
    const life = details.find((d) => /validity/i.test(d.name))?.value ?? "", heading = `${category.type} ${sub.type}`;
    rest.set(raw.id, { operator: "jio", key: `jio-${raw.id}`, price, group: GROUPS.find(([re]) => re.test(heading))?.[1] ?? "other", name: (sub.type ?? category.type ?? "").trim(), validity: life, days: validity(life)?.days ?? 0, details });
  }
  const byPrice = (a: { price: number }, b: { price: number }) => a.price - b.price;
  return { plans: [...out.values()].sort(byPrice), packs: [...rest.values()].sort(byPrice) };
}
