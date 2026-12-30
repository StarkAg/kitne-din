import type { Operator, Plan } from "@/convex/shape";
import type { Lang } from "./site";

export const NAME: Record<Operator, string> = { jio: "Jio", airtel: "Airtel" };
export const OFFICIAL: Record<Operator, { host: string; buy: string; source: string }> = {
  jio: { host: "jio.com", buy: "https://www.jio.com/selfcare/plans/mobility/prepaid-plans-home/", source: "https://www.jio.com/selfcare/plans/mobility/prepaid-plans-home/" },
  airtel: { host: "airtel.in", buy: "https://www.airtel.in/recharge/prepaid/packs", source: "https://www.airtel.in/terms-conditions/prepaidvouchers" },
};
export const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const day = (at: number, lang: Lang) =>
  new Intl.DateTimeFormat(lang === "hi" ? "hi-IN-u-nu-latn" : "en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(at);
export const isoDay = (at: number) => new Date(at + 19_800_000).toISOString().slice(0, 10);

const HI_UNIT: Record<string, string> = { day: "दिन", days: "दिन", month: "महीना", hour: "घंटा", years: "साल" };
export function lastsFor(p: Plan, lang: Lang) {
  const [n, unit] = p.validity.split(" ");
  return lang === "hi" ? `${n} ${HI_UNIT[unit] ?? unit}` : p.validity;
}
export function dataOf(p: Plan, lang: Lang) {
  const hi = lang === "hi";
  if (p.data === "none") return hi ? "डेटा नहीं" : "No data";
  if (p.data === "unlimited") return hi ? "अनलिमिटेड डेटा" : "Unlimited data";
  if (p.data === "total") return hi ? `कुल ${p.gb} GB` : `${p.gb} GB total`;
  const extra = p.extraGb ? ` + ${p.extraGb} GB` : "";
  return hi ? `रोज़ ${p.gb} GB${extra}` : `${p.gb} GB a day${extra}`;
}
export function smsOf(p: Plan, lang: Lang) {
  if (!p.sms) return "";
  const n = p.sms.split(" ")[0];
  return p.sms.includes("a day") ? (lang === "hi" ? `रोज़ ${n} SMS` : `${n} SMS a day`) : `${n} SMS`;
}
/** "रोज़ 2 GB, 5G फ़ोन पर अनलिमिटेड, सारी कॉल फ़्री" */
export function gives(p: Plan, lang: Lang) {
  const hi = lang === "hi";
  const parts = [dataOf(p, lang)];
  if (p.fiveG && p.data !== "unlimited") parts.push(hi ? "5G फ़ोन पर अनलिमिटेड" : "unlimited on a 5G phone");
  if (p.kind === "plan") parts.push(hi ? "सारी कॉल फ़्री" : "all calls free");
  return parts.join(", ");
}

const NOTES: [RegExp, string][] = [
  [/^5G phones in 5G areas only\.$/, "सिर्फ़ 5G फ़ोन पर, जहाँ 5G आता हो।"],
  [/^Midnight to 5 am only\.$/, "सिर्फ़ रात 12 से सुबह 5 बजे तक।"],
  [/^Not on Airtel's own terms page, so check it shows for your number\.$/, "Airtel के नियमों वाले पेज पर यह नहीं दिखता, इसलिए पहले देख लो कि तुम्हारे नंबर पर आता है या नहीं।"],
  [/^Some listings say (.+) SMS a day\.$/, "कुछ जगह रोज़ $1 SMS लिखा है।"],
  [/^Some listings say 3 or 4 GB a day\.$/, "कुछ जगह रोज़ 3 या 4 GB लिखा है।"],
  [/^Some listings say (.+) GB a day\.$/, "कुछ जगह रोज़ $1 GB लिखा है।"],
  [/^JioHotstar Mobile is included while Jio's offer runs\.$/, "जब तक Jio का ऑफ़र है, JioHotstar Mobile साथ में मिलता है।"],
  [/^Includes (₹[\d.]+) talktime\.$/, "$1 का टॉकटाइम भी मिलता है।"],
  [/^SMS count not confirmed\.$/, "SMS कितने हैं, यह पक्का नहीं है।"],
  [/^Also works abroad: 7 GB, 100 minutes and 200 SMS for the year\.$/, "विदेश में भी चलता है: साल भर में 7 GB, 100 मिनट और 200 SMS।"],
  [/^Only in Punjab, Haryana, UP, MP, Gujarat, Maharashtra, Mumbai, Kerala, West Bengal, Kolkata and Odisha\.$/, "सिर्फ़ पंजाब, हरियाणा, UP, MP, गुजरात, महाराष्ट्र, मुंबई, केरल, पश्चिम बंगाल, कोलकाता और ओडिशा में।"],
  [/^(Jio|Airtel) (₹[\d,]+) is no longer listed\.$/, "$1 का $2 वाला प्लान अब नहीं दिखता।"],
  [/^(Jio|Airtel) (₹[\d,]+) added, (\d+) days?\.$/, "$1 ने $2 का नया प्लान निकाला, $3 दिन।"],
  [/^(Jio|Airtel) (₹[\d,]+) added, .+\.$/, "$1 ने $2 का नया प्लान निकाला।"],
  [/^(Jio|Airtel) (₹[\d,]+) now gives something different\.$/, "$1 के $2 वाले प्लान में अब कुछ बदल गया है।"],
  [/^Airtel now lists (₹[\d,]+)\. Details not confirmed yet\.$/, "Airtel पर $1 का नया दाम दिखा है। क्या मिलता है, यह अभी पक्का नहीं।"],
];
const one = (text: string) => { for (const [from, to] of NOTES) if (from.test(text)) return text.replace(from, to); return text; };
/** Notes are stored in English. One that has no Hindi yet is shown as it is. */
export function noteOf(text: string, lang: Lang) {
  if (lang === "en" || !text) return text;
  const whole = one(text);
  return whole !== text ? whole : text.split(/(?<=\.) (?=[A-Z])/).map(one).join(" ");
}

export const T = {
  hi: {
    brand: "सही रिचार्ज", other: "English",
    nav: { check: "लुट रहे हो?", calls: "सिर्फ़ कॉल", data: "खुला डेटा" },
    skip: "सीधे जवाब पर जाओ",
    h1: "अपनी ज़रूरत का सही प्लान चुनो", sub: "Jio और Airtel का प्रचार हटाकर, सिर्फ़ दाम, दिन और डेटा।", who: "Jio या Airtel, सस्ता कौन?",
    sim: "SIM", both: "दोनों", length: "कितने दिन", net: "इंटरनेट",
    lengths: { month: "1 महीना", two: "2 महीने", three: "84 दिन", year: "1 साल" },
    nets: { none: "सिर्फ़ कॉल", little: "थोड़ा", daily: "रोज़ 1.5 GB", "5g": "2 GB + 5G" },
    string: "28 दिन का", unlimited: "अनलिमिटेड", none: "नहीं", calls: "कॉल", allFree: "सारी फ़्री", apps: "साथ में", dearer: "महँगा", cheapestTag: "सबसे सस्ता",
    near: (who: string, l: string) => `${who} पर ${l} का ठीक ऐसा प्लान नहीं है। जो सबसे पास है, वह दिखाया है।`,
    send: "कार्ड शेयर करो", saved: "फ़ोटो सेव हो गई", buy: (h: string) => `${h} पर रिचार्ज`,
    checked: (d: string) => `आख़िरी अपडेट: ${d}`,
    checkH: "लुट रहे हो या बचा रहे हो?", checkP: "जो रिचार्ज कराते हो, वह चुनो। उतना ही डेटा कहीं सस्ता मिला तो बता देंगे।",
    myPlan: "मेरा रिचार्ज",
    verdict: { best: "सही पकड़े हो!", bit: "थोड़ा कट रहा है।", lot: "लुट रहे हो!" },
    bestP: "इतने डेटा में इससे सस्ता न Jio पर है, न Airtel पर।",
    extra: (n: string) => `साल में ${n} ज़्यादा जा रहे हैं।`,
    take: "यह लो", yours: "तुम्हारा", upfront: (n: string) => `एक साथ ${n} देने होंगे।`,
    lose: (a: string) => `पर इसमें ${a} नहीं मिलेगा।`,
    same: (op: string, price: string, days: string) => `SIM नहीं बदलनी? तो ${op} का ${price} लो, ${days}।`,
    score: (n: number) => `${n} मुक़ाबले, कौन जीता?`, scoreNote: (d: string) => `दिन बराबर हों तो दाम से, नहीं तो 28 दिन के हिसाब से। अपडेट: ${d}।`,
    equal: "बराबर", cheaper: (n: string) => `${n} सस्ता`, cheaper28: (n: string) => `28 दिन में ${n} सस्ता`,
    pairs: { "calls-month": "सिर्फ़ कॉल, 1 महीना", "calls-season": "सिर्फ़ कॉल, 84 दिन", "calls-year": "सिर्फ़ कॉल, साल भर", "little-month": "थोड़ा नेट, 28 दिन", "1.5-season": "रोज़ 1.5 GB, 84 दिन", "2-month": "2 GB + 5G, 1 महीना", "2-season": "2 GB + 5G, 84 दिन", "daily-year": "रोज़ नेट + 5G, साल भर", "unlimited-year": "अनलिमिटेड, साल भर" } as Record<string, string>,
    lists: "सारे प्लान देखो", from: (n: string) => `${n} से`, count: (n: number) => `${n} प्लान`,
    faq: "लोग यह भी पूछते हैं",
    trust: "भरोसा क्यों करें", trustMore: "डेटा कहाँ से आता है",
    trustP: "Jio का सब कुछ सीधे jio.com से आता है। Airtel सिर्फ़ दाम की सूची खुले में देता है, इसलिए उसके प्लान में क्या मिलता है, वह हमने हाथ से जोड़ा है। रिचार्ज से पहले एक बार ऐप में देख लेना।",
    changes: "क्या बदला", noChanges: "पहली जाँच के बाद से कोई दाम नहीं बदला।",
    cols: { plan: "प्लान", days: "कितने दिन", data: "डेटा", cost: "28 दिन का" },
    sort: "क्रम", sorts: { cost: "28 दिन में सबसे सस्ता", price: "सबसे कम दाम", days: "सबसे ज़्यादा दिन", data: "सबसे ज़्यादा डेटा" },
    maths: "असल में कितने का पड़ा", perDay: "एक दिन का", per28: "28 दिन का", perYear: "साल भर का",
    better: "इससे सस्ता", similar: "इसी के आसपास", like: (op: string) => `सामने ${op} का सबसे मिलता-जुलता प्लान है।`, note: "ध्यान दो",
    home: "होम", plan: "प्लान", all: (op: string) => `${op} के सारे प्लान`,
    notOurs: "यह साइट Jio या Airtel की नहीं है, और यहाँ कोई रिचार्ज नहीं होता। दाम बदल सकते हैं।",
    missing: "यह पन्ना नहीं मिला", missingP: "हो सकता है यह प्लान बंद हो गया हो। नया चुन लो।", back: "प्लान चुनो",
    pack: "डेटा पैक",
    find: {
      go: "मेरा प्लान ढूँढो", nav: "प्लान ढूँढो", h1: "कौन सा प्लान लूँ?", lead: "3 से 5 आसान सवाल। जवाब देते जाओ, बेकार के प्लान हटते जाएँगे।",
      left: "प्लान बचे", step: (n: number, of: number) => `सवाल ${n} / ${of}`, back: "पीछे",
      ask: { net: "इंटरनेट कितना चाहिए?", fiveG: "अनलिमिटेड 5G चाहिए?", days: "एक बार में कितने दिन का?", sim: "कौन सी SIM?", app: "साथ में कौन सा ऐप चाहिए?" },
      names: { net: "इंटरनेट", fiveG: "5G", days: "कितने दिन", sim: "SIM", app: "ऐप" },
      options: {
        net: { none: ["बिल्कुल नहीं", "सिर्फ़ कॉल और SMS"], little: ["थोड़ा सा", "घर पर Wi-Fi है, बाहर बस WhatsApp और UPI"], daily: ["रोज़", "रील, YouTube, गाने: दिन का 1.5 GB"], heavy: ["बहुत ज़्यादा", "फ़िल्में, गेम, हॉटस्पॉट: 2.5 GB या अनलिमिटेड"] },
        fiveG: { yes: ["हाँ", "फ़ोन 5G वाला है और यहाँ 5G आता है"], no: ["नहीं", "फ़ोन 4G वाला है, या पता नहीं"] },
        days: { month: ["1 महीना", "28 से 36 दिन"], season: ["2 से 3 महीने", "50 से 98 दिन"], year: ["1 साल", "एक बार कराओ, साल भर की छुट्टी"], any: ["जो सस्ता पड़े", "दिन से फ़र्क़ नहीं पड़ता"] },
        sim: { jio: ["Jio", "मेरी SIM Jio की है"], airtel: ["Airtel", "मेरी SIM Airtel की है"], both: ["कोई भी", "SIM बदलने में दिक़्क़त नहीं"] },
        app: { none: ["कोई नहीं", ""], hotstar: ["JioHotstar", ""], netflix: ["Netflix", ""], prime: ["Prime", ""] },
      },
      from: (n: string) => `28 दिन का ${n} से`, noneHas: "ठीक ऐसा नहीं है, सबसे पास वाला दिखाएँगे",
      best: "तुम्हारे लिए सबसे अच्छा", near: "ठीक ऐसा नहीं मिला, सबसे पास यह है", nearest: "सबसे पास", mine: "मेरे लिए सही प्लान",
      asked: "तुमने माँगा", gets: "इसमें मिलेगा", met: "मिलेगा", missed: "नहीं मिलेगा", change: "बदलो", cheap: "कम से कम", more: (p: string) => `${p} की पूरी जानकारी`,
      others: "ये भी चुन सकते हो", nearby: "इसके आसपास", close: "दिन अलग, पर देख लो", again: "फिर से शुरू करो",
      only: (d: string) => `${d} चलेगा`, noApp: (a: string) => `${a} नहीं`, no5g: "अनलिमिटेड 5G नहीं", fiveG: "5G अनलिमिटेड", with: (a: string) => `साथ में ${a}`, more_: "ज़्यादा डेटा", less: "डेटा थोड़ा कम", sim: (o: string) => `${o} की SIM`, upfront: (n: string) => `अभी ${n} कम देने होंगे`,
    },
    ticker: "28 दिन में सबसे सस्ते प्लान", stop: "चलती पट्टी रोको", go: "पट्टी चलाओ", madeBy: "StarkAg ने बनाया, GitHub पर देखो",
  },
  en: {
    brand: "Sahi Recharge", other: "हिन्दी",
    nav: { check: "Overpaying?", calls: "Calls only", data: "Open data" },
    skip: "Go straight to the answer",
    h1: "Choose the best plan for your needs", sub: "Jio and Airtel plans, minus the marketing.", who: "Jio or Airtel, who is cheaper?",
    sim: "SIM", both: "Both", length: "How long", net: "Internet",
    lengths: { month: "1 month", two: "2 months", three: "84 days", year: "1 year" },
    nets: { none: "Calls only", little: "A little", daily: "1.5 GB/day", "5g": "2 GB + 5G" },
    string: "for 28 days", unlimited: "Unlimited", none: "No", calls: "Calls", allFree: "All free", apps: "Comes with", dearer: "Costs more", cheapestTag: "Cheapest",
    near: (who: string, l: string) => `${who}: no plan exactly like this for ${l}. The closest one is shown.`,
    send: "Share card", saved: "Picture saved", buy: (h: string) => `Recharge on ${h}`,
    checked: (d: string) => `Last updated: ${d}`,
    checkH: "Is your recharge costing too much?", checkP: "Pick the recharge you usually buy. If the same data is cheaper somewhere, this will say so.",
    myPlan: "My recharge",
    verdict: { best: "Good pick.", bit: "You pay a bit extra.", lot: "You are overpaying." },
    bestP: "Neither Jio nor Airtel sells this much data for less.",
    extra: (n: string) => `${n} more than you need to, every year.`,
    take: "Take this one", yours: "Yours", upfront: (n: string) => `You pay ${n} in one go.`,
    lose: (a: string) => `It does not come with ${a}.`,
    same: (op: string, price: string, days: string) => `Keeping your SIM? Then take ${op} ${price}, ${days}.`,
    score: (n: number) => `${n} match-ups, who won?`, scoreNote: (d: string) => `Judged by price when the days match, otherwise by the cost of 28 days. Updated ${d}.`,
    equal: "Same", cheaper: (n: string) => `${n} cheaper`, cheaper28: (n: string) => `${n} less per 28 days`,
    pairs: { "calls-month": "Calls only, a month", "calls-season": "Calls only, 84 days", "calls-year": "Calls only, a year", "little-month": "A little data, 28 days", "1.5-season": "1.5 GB a day, 84 days", "2-month": "2 GB + 5G, 1 month", "2-season": "2 GB + 5G, 84 days", "daily-year": "Daily data and 5G, a year", "unlimited-year": "Unlimited data, a year" } as Record<string, string>,
    lists: "See every plan", from: (n: string) => `from ${n}`, count: (n: number) => `${n} plans`,
    faq: "People also ask",
    trust: "Where the numbers come from", trustMore: "About the data",
    trustP: "Everything about Jio comes straight from jio.com. Airtel only publishes its list of prices openly, so what each Airtel plan gives was put together by hand. Check the plan in your app before you pay.",
    changes: "What changed", noChanges: "No price has changed since the first check.",
    cols: { plan: "Plan", days: "Lasts", data: "Data", cost: "Per 28 days" },
    sort: "Order", sorts: { cost: "Cheapest per 28 days", price: "Lowest price", days: "Most days", data: "Most data" },
    maths: "What it really costs", perDay: "One day", per28: "28 days", perYear: "A year",
    better: "Cheaper than this", similar: "Close to this", like: (op: string) => `Next to it is the ${op} plan most like it.`, note: "Good to know",
    home: "Home", plan: "Plan", all: (op: string) => `All ${op} plans`,
    notOurs: "This site is not run by Jio or Airtel and sells no recharges. Prices can change.",
    missing: "This page does not exist", missingP: "The plan may have been withdrawn. Pick a new one.", back: "Pick a plan",
    pack: "data pack",
    find: {
      go: "Find my plan", nav: "Find a plan", h1: "Which plan should I take?", lead: "3 to 5 easy questions. With every answer, the plans you do not need drop out.",
      left: "plans left", step: (n: number, of: number) => `Question ${n} of ${of}`, back: "Back",
      ask: { net: "How much internet do you need?", fiveG: "Do you want unlimited 5G?", days: "How long should one recharge last?", sim: "Which SIM?", app: "Which app do you want with it?" },
      names: { net: "Internet", fiveG: "5G", days: "Lasts", sim: "SIM", app: "App" },
      options: {
        net: { none: ["None", "Only calls and SMS"], little: ["A little", "Wi-Fi at home, just WhatsApp and UPI outside"], daily: ["Every day", "Reels, YouTube, music: 1.5 GB a day"], heavy: ["A lot", "Films, games, hotspot: 2.5 GB or unlimited"] },
        fiveG: { yes: ["Yes", "I have a 5G phone and 5G works here"], no: ["No", "My phone is 4G, or I am not sure"] },
        days: { month: ["1 month", "28 to 36 days"], season: ["2 to 3 months", "50 to 98 days"], year: ["1 year", "Pay once and forget it"], any: ["Whatever is cheapest", "The days do not matter"] },
        sim: { jio: ["Jio", "My SIM is Jio"], airtel: ["Airtel", "My SIM is Airtel"], both: ["Either", "I do not mind changing SIM"] },
        app: { none: ["None", ""], hotstar: ["JioHotstar", ""], netflix: ["Netflix", ""], prime: ["Prime", ""] },
      },
      from: (n: string) => `from ${n} for 28 days`, noneHas: "No exact match, the closest will be shown",
      best: "Best for you", near: "No exact match, this is the closest", nearest: "Closest", mine: "The right plan for me",
      asked: "You asked for", gets: "You get", met: "Matches", missed: "Does not match", change: "Change", cheap: "The least", more: (p: string) => `All about ${p}`,
      others: "You can also pick", nearby: "Also close", close: "Different days, worth a look", again: "Start again",
      only: (d: string) => `lasts ${d}`, noApp: (a: string) => `no ${a}`, no5g: "no unlimited 5G", fiveG: "unlimited 5G", with: (a: string) => `with ${a}`, more_: "more data", less: "a little less data", sim: (o: string) => `${o} SIM`, upfront: (n: string) => `${n} less to pay now`,
    },
    ticker: "Cheapest plans per 28 days", stop: "Stop the moving strip", go: "Start the moving strip", madeBy: "Made by StarkAg on GitHub",
  },
};
export type Words = (typeof T)["hi"];
