import type { Plan } from "@/convex/shape";
import { cheapest, pairs, per28, usual } from "./pick";
import type { Lang } from "./site";
import { NAME, dataOf, lastsFor, rupees } from "./words";

/** Answers are worked out from the plans, so a price change cannot leave an old one behind. */
export function faq(plans: Plan[], lang: Lang): { q: string; a: string }[] {
  const hi = lang === "hi";
  const say = (p: Plan) => `${NAME[p.operator]} ${rupees(p.price)}`;
  const yearly = (data: Plan["data"]) => cheapest(plans.filter((p) => usual(p) && p.days >= 330 && p.data === data))[0];
  const calls = yearly("none"), little = yearly("total");
  const alive = plans.filter(usual).sort((a, b) => a.price - b.price)[0], aliveBest = cheapest(plans.filter((p) => usual(p) && p.data === "none"))[0];
  const g5 = cheapest(plans.filter((p) => usual(p) && p.fiveG)), g5low = [...g5].sort((a, b) => a.price - b.price)[0];
  const rows = pairs(plans), jio = rows.filter((r) => r.winner === "jio").length, airtel = rows.filter((r) => r.winner === "airtel").length;
  const top = jio >= airtel ? "Jio" : "Airtel", most = Math.max(jio, airtel);
  return hi ? [
    { q: "साल भर का सबसे सस्ता रिचार्ज कौन सा है?", a: `सिर्फ़ कॉल चाहिए तो ${say(calls)}, ${lastsFor(calls, lang)}। थोड़ा इंटरनेट भी चाहिए तो ${say(little)}, ${lastsFor(little, lang)}, ${dataOf(little, lang)}।` },
    { q: "SIM बस चालू रखनी है, सबसे सस्ता क्या पड़ेगा?", a: `सबसे कम पैसे ${say(alive)} में लगते हैं, पर वह ${lastsFor(alive, lang)} ही चलता है। दिन के हिसाब से ${say(aliveBest)} सबसे सस्ता है, 28 दिन का ${rupees(per28(aliveBest))}।` },
    { q: "28 दिन और 1 महीने वाले प्लान में क्या फ़र्क़ है?", a: "28 दिन वाला साल में 13 बार कराना पड़ता है, 1 महीने वाला 12 बार। 1 महीने वाला हर महीने उसी तारीख़ को ख़त्म होता है, इसलिए याद रखना आसान है।" },
    { q: "Jio सस्ता है या Airtel?", a: `ऊपर के ${rows.length} मुक़ाबलों में से ${most} में ${top} सस्ता निकला। पर सबसे पहले यह देखो कि तुम्हारे घर पर किसका नेटवर्क आता है।` },
    { q: "अनलिमिटेड 5G वाला सबसे सस्ता प्लान कौन सा है?", a: `कम से कम ${say(g5low)} से 5G अनलिमिटेड मिलता है, ${lastsFor(g5low, lang)}। दिन के हिसाब से ${say(g5[0])} सबसे सस्ता है, 28 दिन का ${rupees(per28(g5[0]))}। फ़ोन 5G वाला होना चाहिए।` },
    { q: "क्या यहाँ से रिचार्ज हो जाएगा?", a: "नहीं। यह साइट सिर्फ़ बताती है कि कौन सा प्लान लेना है। रिचार्ज Jio या Airtel की अपनी साइट या ऐप से ही करना।" },
  ] : [
    { q: "What is the cheapest recharge for a whole year?", a: `For calls only it is ${say(calls)}, ${lastsFor(calls, lang)}. If you want a little internet too, it is ${say(little)}, ${lastsFor(little, lang)}, ${dataOf(little, lang)}.` },
    { q: "What is the cheapest way to keep a SIM active?", a: `The smallest payment is ${say(alive)}, but it only lasts ${lastsFor(alive, lang)}. Counted by the day, ${say(aliveBest)} is the cheapest, at ${rupees(per28(aliveBest))} for 28 days.` },
    { q: "What is the difference between a 28 day plan and a 1 month plan?", a: "A 28 day plan has to be bought 13 times a year, a 1 month plan 12 times. The 1 month plan also ends on the same date every month, so it is easier to remember." },
    { q: "Is Jio cheaper than Airtel?", a: `${top} is cheaper in ${most} of the ${rows.length} match-ups above. Check first which network works well in your home.` },
    { q: "Which is the cheapest plan with unlimited 5G?", a: `Unlimited 5G starts at ${say(g5low)}, ${lastsFor(g5low, lang)}. Counted by the day, ${say(g5[0])} is the cheapest, at ${rupees(per28(g5[0]))} for 28 days. You need a 5G phone.` },
    { q: "Can I recharge here?", a: "No. This site only tells you which plan to buy. Recharge on Jio's or Airtel's own site or app." },
  ];
}
