import type { Plan } from "@/convex/shape";
import { cheapest, per28 } from "./pick";
import type { Lang } from "./site";
import { NAME, dataOf, lastsFor, rupees } from "./words";

type Copy = { name: string; h1: string; title: string; description: string; lead: string };
export type ListPage = { slug: string; test: (p: Plan) => boolean; hi: (list: Plan[], year: number) => Copy; en: (list: Plan[], year: number) => Copy };

const isPlan = (p: Plan) => p.kind === "plan";
const lowest = (list: Plan[]) => [...list].sort((a, b) => a.price - b.price)[0];
const say = (p: Plan, lang: Lang) => `${NAME[p.operator]} ${rupees(p.price)} (${lastsFor(p, lang)}, ${dataOf(p, lang)})`;
/** Two true sentences about any list. */
const facts = (list: Plan[], lang: Lang) => {
  const low = lowest(list), best = cheapest(list)[0], n = rupees(per28(best));
  if (low.key === best.key) return lang === "hi" ? `सबसे सस्ता ${say(low, lang)} है, 28 दिन का ${n} पड़ता है।` : `The cheapest is ${say(low, lang)}, which works out to ${n} for 28 days.`;
  return lang === "hi"
    ? `सबसे कम दाम ${say(low, lang)} का है। पर दिन के हिसाब से ${say(best, lang)} सबसे सस्ता है, 28 दिन का ${n}।`
    : `The lowest price is ${say(low, lang)}. Counted by the day, ${say(best, lang)} is the cheapest, at ${n} for 28 days.`;
};

const operatorPage = (who: "jio" | "airtel"): ListPage => ({
  slug: `${who}-recharge-plans`, test: (p) => isPlan(p) && p.operator === who,
  hi: (l, y) => ({
    name: `${NAME[who]} के प्लान`, h1: `${NAME[who]} के सारे रिचार्ज प्लान`, title: `${NAME[who]} रिचार्ज प्लान ${y}: दाम, दिन और डेटा की पूरी सूची`,
    description: `${NAME[who]} के ${l.length} प्रीपेड प्लान एक सूची में: दाम, कितने दिन चलेगा, कितना डेटा मिलेगा, और 28 दिन का असली ख़र्च। सबसे सस्ता प्लान सबसे ऊपर।`,
    lead: `${l.length} प्लान, ${rupees(lowest(l).price)} से शुरू। ${facts(l, "hi")} हर प्लान में सारी कॉल फ़्री हैं।`,
  }),
  en: (l, y) => ({
    name: `${NAME[who]} plans`, h1: `Every ${NAME[who]} prepaid recharge plan`, title: `${NAME[who]} recharge plans ${y}: price, days and data`,
    description: `All ${l.length} ${NAME[who]} prepaid plans in one list: price, how many days each lasts, the data, and the real cost of 28 days. Cheapest first.`,
    lead: `${l.length} plans, starting at ${rupees(lowest(l).price)}. ${facts(l, "en")} Every plan includes free calls to all networks.`,
  }),
});
const daysPage = (slug: string, test: (p: Plan) => boolean, hiDays: string, enDays: string, hiWhy: string, enWhy: string): ListPage => ({
  slug, test: (p) => isPlan(p) && test(p),
  hi: (l, y) => ({
    name: `${hiDays} वाले प्लान`, h1: `${hiDays} वाले रिचार्ज, Jio और Airtel`, title: `${hiDays} वाला रिचार्ज ${y}: Jio और Airtel के सस्ते प्लान`,
    description: `${hiDays} चलने वाले ${l.length} प्लान, Jio और Airtel दोनों के, सबसे सस्ते से शुरू। हर प्लान का डेटा, SMS और 28 दिन का असली ख़र्च एक साथ देखो।`,
    lead: `${facts(l, "hi")} ${hiWhy}`,
  }),
  en: (l, y) => ({
    name: `${enDays} plans`, h1: `${enDays} recharges from Jio and Airtel`, title: `${enDays} recharge plans ${y}: Jio and Airtel compared`,
    description: `${l.length} Jio and Airtel recharges that last ${enDays}, cheapest first, with the data, SMS and the real cost of 28 days for every plan side by side.`,
    lead: `${facts(l, "en")} ${enWhy}`,
  }),
});

export const LISTS: ListPage[] = [
  operatorPage("jio"),
  operatorPage("airtel"),
  {
    slug: "calls-only-plans", test: (p) => isPlan(p) && p.data === "none",
    hi: (l, y) => ({
      name: "सिर्फ़ कॉल वाले", h1: "सिर्फ़ कॉल वाले रिचार्ज, बिना इंटरनेट", title: `बिना डेटा वाला रिचार्ज ${y}: Jio और Airtel सिर्फ़ कॉल प्लान`,
      description: `घर पर Wi-Fi है या SIM सिर्फ़ चालू रखनी है? Jio और Airtel के ${l.length} सिर्फ़ कॉल और SMS वाले प्लान, सबसे सस्ते से शुरू, 28 दिन के ख़र्च के साथ।`,
      lead: `घर पर Wi-Fi है, माँ-पापा का फ़ोन है, या दूसरी SIM बस चालू रखनी है, तो इंटरनेट के पैसे क्यों देने। ${facts(l, "hi")}`,
    }),
    en: (l, y) => ({
      name: "Calls only plans", h1: "Calls only recharges, no internet", title: `Calls only recharge plans ${y}: Jio and Airtel, no data`,
      description: `Have Wi-Fi, or just keeping a SIM alive? ${l.length} Jio and Airtel plans with calls and SMS and no data, cheapest first, with the real cost of 28 days.`,
      lead: `For a parent's phone, a second SIM, or a home with Wi-Fi, there is no need to pay for data. ${facts(l, "en")}`,
    }),
  },
  daysPage("365-day-plans", (p) => p.days >= 330 && p.days <= 366, "साल भर", "One year",
    "एक बार कराओ, साल भर की छुट्टी। दिन ध्यान से देखना, 336 दिन वाला प्लान साल से 29 दिन पहले ख़त्म हो जाता है।", "Pay once and forget it. Watch the day count: a 336 day plan ends 29 days before the year does."),
  daysPage("84-day-plans", (p) => p.days === 84, "84 दिन", "84 days",
    "84 दिन मतलब पूरी 3 लड़ी, यानी 28 दिन वाले तीन रिचार्ज एक साथ। साल में ऐसे 4 से थोड़े ज़्यादा लगते हैं।", "84 days is exactly three 28 day recharges in one. A year takes a little over four of them."),
  daysPage("28-day-plans", (p) => p.days === 28, "28 दिन", "28 days",
    "28 दिन पूरा महीना नहीं होता। साल में 12 नहीं, 13 बार रिचार्ज कराना पड़ता है।", "28 days is not a full month. A year takes 13 recharges, not 12."),
  {
    slug: "unlimited-5g-plans", test: (p) => isPlan(p) && p.fiveG,
    hi: (l, y) => ({
      name: "अनलिमिटेड 5G वाले", h1: "अनलिमिटेड 5G वाले रिचार्ज", title: `अनलिमिटेड 5G रिचार्ज ${y}: Jio और Airtel के सस्ते प्लान`,
      description: `Jio और Airtel के ${l.length} प्लान जिनमें 5G फ़ोन पर डेटा अनलिमिटेड चलता है, सबसे सस्ते से शुरू। दाम, दिन और 28 दिन का असली ख़र्च एक साथ।`,
      lead: `${facts(l, "hi")} अनलिमिटेड तभी चलेगा जब फ़ोन 5G वाला हो और इलाक़े में 5G आता हो, वरना रोज़ वाला डेटा ही मिलेगा।`,
    }),
    en: (l, y) => ({
      name: "Unlimited 5G plans", h1: "Recharges with unlimited 5G", title: `Unlimited 5G plans ${y}: cheapest from Jio and Airtel`,
      description: `${l.length} Jio and Airtel plans where data is unlimited on a 5G phone, cheapest first, with the price, the days and the real cost of 28 days.`,
      lead: `${facts(l, "en")} Unlimited only works on a 5G phone in an area with 5G. Everywhere else you get the plan's daily data.`,
    }),
  },
  {
    slug: "data-packs", test: (p) => p.kind === "addon",
    hi: (l, y) => ({
      name: "डेटा पैक", h1: "डेटा ख़त्म? ये पैक जोड़ लो", title: `डेटा पैक ${y}: Jio और Airtel के ऐड-ऑन, दाम और GB`,
      description: `चालू प्लान के ऊपर डलने वाले ${l.length} डेटा पैक, Jio और Airtel दोनों के। कितने रुपये में कितने GB और कितने दिन, सब एक सूची में देखो।`,
      lead: `ये पैक अकेले नहीं चलते, साथ में कोई चालू प्लान होना चाहिए। ${l.length} पैक, ${rupees(lowest(l).price)} से शुरू। सिर्फ़ कॉल वाले प्लान में कभी-कभार इंटरनेट चाहिए, तो यही रास्ता सस्ता है।`,
    }),
    en: (l, y) => ({
      name: "Data packs", h1: "Out of data? Add one of these", title: `Data packs ${y}: Jio and Airtel add-ons by price and GB`,
      description: `${l.length} data packs from Jio and Airtel that go on top of a running plan. See how many GB each one gives, for how many rupees and how many days.`,
      lead: `These do not work alone. They need a running plan underneath. ${l.length} packs, starting at ${rupees(lowest(l).price)}. If you are on a calls only plan and need internet now and then, this is the cheap way.`,
    }),
  },
];
export const ABOUT = "about-the-data", CHECK = "check-my-recharge", FIND = "find-my-plan";
export const listCopy = (page: ListPage, plans: Plan[], year: number, lang: Lang) => {
  const list = page.slug === "data-packs" ? plans.filter(page.test) : cheapest(plans.filter(page.test));
  return { list, ...page[lang](list, year) };
};
