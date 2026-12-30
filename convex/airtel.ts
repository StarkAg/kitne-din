// Airtel has no open plan list: its price page asks for an Airtel number. The prices below are checked every week
// against Airtel's public terms page; what each one gives was compiled by hand on 30 December 2026 from several
// public listings and news reports. Where two listings disagree, the note says so.
import type { Plan } from "./shape";

export const AIRTEL_URL = "https://www.airtel.in/terms-conditions/prepaidvouchers";

/** The price points Airtel's own terms page names as unlimited-calling plans. */
export function parseAirtelPrices(html: string): number[] {
  const text = html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
  const m = /price points ([\d,\s]+?) which offer unlimited calling/i.exec(text);
  return m ? [...new Set(m[1].split(/[,\s]+/).map(Number).filter((n) => n > 0))] : [];
}

/** Prices Airtel's terms page does not name, though several listings carry them. Never treated as withdrawn. */
export const OFF_LIST = [185, 203, 206, 299];

const SOME = "Only in Punjab, Haryana, UP, MP, Gujarat, Maharashtra, Mumbai, Kerala, West Bengal, Kolkata and Odisha.";
const OFF = "Not on Airtel's own terms page, so check it shows for your number.";

type Row = [price: number, validity: string, data: string, sms: string, more?: { five?: boolean; apps?: string[]; note?: string; where?: string }];
const PLANS: Row[] = [
  [185, "28 days", "none", "300", { note: OFF }],
  [199, "28 days", "2", "100 a day"],
  [203, "30 days", "none", "300", { note: OFF }],
  [206, "1 month", "none", "300", { note: OFF }],
  [219, "28 days", "3", "300", { note: "Some listings say 100 SMS a day." }],
  [299, "28 days", "1/day", "100 a day", { note: OFF }],
  [348, "28 days", "2/day", "100 a day", { where: SOME }],
  [349, "28 days", "1.5/day", "100 a day", { five: true, note: "Some listings say 2 GB a day." }],
  [355, "30 days", "25", "300"],
  [379, "1 month", "2/day", "100 a day", { five: true }],
  [399, "28 days", "unlimited", "100 a day", { five: true, note: "Some listings say 2.5 GB a day." }],
  [409, "28 days", "2.5/day", "100 a day"],
  [429, "1 month", "2.5/day", "100 a day", { five: true }],
  [449, "28 days", "unlimited", "100 a day", { five: true, apps: ["Airtel Xstream Play", "Google One"], note: "Some listings say 3 or 4 GB a day." }],
  [469, "84 days", "none", "900"],
  [489, "77 days", "6", "600"],
  [548, "84 days", "7", "900"],
  [589, "30 days", "50", "300"],
  [598, "28 days", "2/day", "100 a day", { five: true, apps: ["Netflix Basic", "JioHotstar", "ZEE5", "Airtel Xstream Play"] }],
  [609, "1 month", "60", "300", { note: "SMS count not confirmed." }],
  [838, "56 days", "3/day", "100 a day", { five: true, apps: ["Amazon Prime"] }],
  [899, "84 days", "1.5/day", "100 a day"],
  [979, "84 days", "2/day", "100 a day", { five: true }],
  [1029, "84 days", "2/day", "100 a day", { apps: ["JioHotstar"] }],
  [1099, "84 days", "unlimited", "100 a day", { five: true, where: SOME }],
  [1199, "84 days", "2.5/day", "100 a day", { five: true, apps: ["Amazon Prime"] }],
  [1729, "84 days", "2/day", "100 a day", { five: true, apps: ["Netflix Basic", "JioHotstar", "ZEE5"] }],
  [1798, "84 days", "3/day", "100 a day", { five: true, apps: ["Netflix Basic"] }],
  [1849, "365 days", "none", "3,600"],
  [2249, "365 days", "30", "3,600"],
  [3599, "365 days", "2/day", "100 a day", { five: true }],
  [3999, "365 days", "unlimited", "100 a day", { five: true }],
  [4999, "365 days", "2.5/day", "100 a day", { note: "Also works abroad: 7 GB, 100 minutes and 200 SMS for the year." }],
];
const ADDONS: Row[] = [
  [22, "1 day", "1", ""], [26, "1 day", "1.5", ""], [33, "1 day", "2", ""], [39, "3 days", "3/day", ""],
  [49, "1 day", "20", ""], [77, "7 days", "5", ""], [99, "2 days", "20/day", ""], [100, "30 days", "6", ""],
  [161, "30 days", "12", ""], [200, "28 days", "30", ""], [279, "30 days", "30", ""], [361, "30 days", "50", ""],
];

const row = (kind: Plan["kind"]) => ([price, validity, data, sms, more = {}]: Row): Plan => ({
  operator: "airtel", key: `airtel-${price}`, price, kind, validity,
  days: validity === "1 month" ? 30 : Number.parseInt(validity),
  data: data === "none" || data === "unlimited" ? data : data.endsWith("/day") ? "daily" : "total",
  gb: Number.parseFloat(data) || 0, extraGb: 0, sms,
  fiveG: more.five ?? false, apps: more.apps ?? [], note: more.note ?? "", where: more.where ?? "",
});
export const AIRTEL: Plan[] = [...PLANS.map(row("plan")), ...ADDONS.map(row("addon"))];
