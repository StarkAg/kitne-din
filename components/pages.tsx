import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { faq } from "@/lib/faq";
import { ABOUT, CHECK, FIND, LISTS, listCopy } from "@/lib/pages";
import { cheapest, gbPerDay, judge, pairs, per28, perYear, rival, usual, type Pair, type Plan } from "@/lib/pick";
import { getData } from "@/lib/plans";
import { LICENCE, crumbs, dataset, faqPage, graph, itemList, meta, service, webPage } from "@/lib/seo";
import { SITE_URL, path, planPath, type Lang } from "@/lib/site";
import { NAME, OFFICIAL, T, dataOf, day, gives, lastsFor, noteOf, rupees, smsOf } from "@/lib/words";
import { Checker } from "./Checker";
import { Fight, tags } from "./Fight";
import { Finder } from "./Finder";
import { Flip } from "./Flip";
import { Picker } from "./Picker";
import { PlanTable } from "./PlanTable";
import { Seen } from "./Seen";
import { Share } from "./Share";
import { JsonLd } from "./Shell";
import { Ticker } from "./Ticker";

const cost = (p: Plan, lang: Lang) => (lang === "hi" ? `${T.hi.string}\u00a0${rupees(per28(p))}` : `${rupees(per28(p))} ${T.en.string}`);

/** Every need both companies sell a plan for, and who is cheaper. */
function Score({ rows, lang, checkedAt }: { rows: Pair[]; lang: Lang; checkedAt: number }) {
  const t = T[lang], won = (who: Pair["winner"]) => rows.filter((r) => r.winner === who).length;
  const jio = won("jio"), airtel = won("airtel"), same = won(null);
  return (
    <section className="band"><div className="wrap split score">
      <div>
        <h2 className="h">{t.score(rows.length)}</h2>
        <Seen className="nums">
          <div className="jio"><dt>Jio</dt><dd><Flip text={String(jio)} /></dd></div><div><dt>{t.equal}</dt><dd><Flip text={String(same)} /></dd></div><div className="airtel"><dt>Airtel</dt><dd><Flip text={String(airtel)} /></dd></div>
        </Seen>
        <p className="fine">{t.scoreNote(day(checkedAt, lang))}</p>
      </div>
      <ul className="bouts">{rows.map((r) => (
        <li key={r.id}>
          <h3>{t.pairs[r.id]}</h3>
          <Link href={planPath(lang, r.jio.key)} className={r.winner === "jio" ? "jio" : undefined} aria-label={`Jio ${rupees(r.jio.price)}`}>{rupees(r.jio.price)}</Link>
          <span>{(tags(r.jio, r.airtel, lang).find((x) => x.win) ?? { text: t.equal }).text}</span>
          <Link href={planPath(lang, r.airtel.key)} className={r.winner === "airtel" ? "airtel" : undefined} aria-label={`Airtel ${rupees(r.airtel.price)}`}>{rupees(r.airtel.price)}</Link>
        </li>
      ))}</ul>
    </div></section>
  );
}

function Lists({ lang, plans, year, not }: { lang: Lang; plans: Plan[]; year: number; not?: string }) {
  const t = T[lang];
  return (
    <section className="band dark"><div className="wrap">
      <h2 className="h">{t.lists}</h2>
      <ul className="index">{LISTS.filter((l) => l.slug !== not).map((l) => {
        const c = listCopy(l, plans, year, lang);
        return <li key={l.slug}><Link href={path(lang, `/${l.slug}`)}><b>{c.name}</b><span>{t.count(c.list.length)}</span><span>{t.from(rupees(Math.min(...c.list.map((p) => p.price))))}</span></Link></li>;
      })}</ul>
    </div></section>
  );
}

/** For the ticker: the plans that cost least for 28 days, Jio and Airtel in turn. */
const running = (plans: Plan[]) => {
  const best = cheapest(plans.filter(usual)), [jio, airtel] = (["jio", "airtel"] as const).map((o) => best.filter((p) => p.operator === o).slice(0, 7));
  return jio.flatMap((p, i) => [p, airtel[i]]).filter(Boolean);
};

// Home

const HOME = {
  hi: (y: number) => ({ title: `सही रिचार्ज: Jio और Airtel के सबसे सस्ते प्लान ${y}`, description: "Jio और Airtel के सारे प्रीपेड रिचार्ज एक जगह। कितने दिन चाहिए और कितना इंटरनेट, बस इतना बताओ और सबसे सस्ता प्लान देखो। Jio या Airtel, सस्ता कौन?" }),
  en: (y: number) => ({ title: `Sahi Recharge: cheapest Jio and Airtel plans ${y}`, description: "Every Jio and Airtel prepaid recharge in one place. Say how many days and how much data you need, and see the cheapest plan. Jio or Airtel, who is cheaper?" }),
};
export async function homeMeta(lang: Lang): Promise<Metadata> { return meta({ lang, to: "/", ...HOME[lang]((await getData()).year) }); }

export async function Home({ lang }: { lang: Lang }) {
  const t = T[lang], { plans, checks, changes, checkedAt, year } = await getData();
  const real = plans.filter((p) => p.kind === "plan"), questions = faq(plans, lang), { title, description } = HOME[lang](year);
  return (
    <>
      <JsonLd data={graph([webPage(lang, "/", title, description, checkedAt), faqPage(lang, questions)])} />
      <Picker plans={real} lang={lang} checked={t.checked(day(checkedAt, lang))} site={SITE_URL} />
      <Ticker label={t.ticker} stop={t.stop} go={t.go} items={running(real).map((p) => ({ href: planPath(lang, p.key), who: p.operator, name: `${NAME[p.operator]} ${rupees(p.price)}`, text: `${lastsFor(p, lang)}, ${cost(p, lang)}` }))} />
      <Score rows={pairs(plans)} lang={lang} checkedAt={checkedAt} />
      <section className="band"><Checker plans={real} lang={lang} site={SITE_URL} /></section>
      <Lists lang={lang} plans={plans} year={year} />
      <section className="band"><div className="wrap split">
        <h2 className="h">{t.faq}</h2>
        <dl className="faq">{questions.map(({ q, a }) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
      </div></section>
      <section className="band"><div className="wrap split">
        <h2 className="h">{t.trust}</h2>
        <div>
          <p>{t.trustP} <Link href={path(lang, `/${ABOUT}`)}>{t.trustMore}</Link></p>
          <ul className="checks">{checks.map((c) => <li key={c.operator}><b>{NAME[c.operator]}</b> {t.checked(day(c.checkedAt, lang))}</li>)}</ul>
          <h3>{t.changes}</h3>
          {changes.length === 0 ? <p>{t.noChanges}</p> : <ul className="checks">{changes.slice(0, 6).map((c) => <li key={c.text + c.at}><b>{day(c.at, lang)}</b> {noteOf(c.text, lang)}</li>)}</ul>}
        </div>
      </div></section>
    </>
  );
}

// Lists, the checker and the data page share one route

const CHECK_COPY = {
  hi: { title: "लुट रहे हो? अपना Jio या Airtel रिचार्ज जाँचो | सही रिचार्ज", description: "जो रिचार्ज हर बार कराते हो, वह चुनो। उतना ही डेटा Jio या Airtel पर कहीं सस्ता मिलता है तो पता चल जाएगा, और साल में कितने रुपये बचेंगे, वह भी।" },
  en: { title: "Are you overpaying? Check your Jio or Airtel recharge", description: "Pick the recharge you usually buy. See at once if Jio or Airtel sells the same amount of data for less, and how many rupees you would save in a year." },
};
const FIND_COPY = {
  hi: { title: "कौन सा रिचार्ज कराऊँ? 5 सवाल में सही प्लान | सही रिचार्ज", description: "3 से 5 आसान सवालों के जवाब दो: कितना इंटरनेट, कितने दिन, कौन सी SIM। Jio और Airtel में तुम्हारे लिए सबसे सस्ता सही प्लान और बाकी विकल्प तुरंत देखो।" },
  en: { title: "Which Jio or Airtel plan should I take? 5 questions", description: "Answer 3 to 5 easy questions on data, days, SIM and apps. See the cheapest Jio or Airtel plan that gives you all of it, and the other plans you can pick." },
};
const ABOUT_COPY = {
  hi: { h1: "डेटा कहाँ से आता है, और इसे कोई भी ले सकता है", title: "Jio और Airtel प्लान का खुला डेटा: JSON और CSV | सही रिचार्ज", description: "सारे Jio और Airtel प्रीपेड प्लान का डेटा मुफ़्त में डाउनलोड करो, JSON या CSV में। यहाँ पढ़ो कि दाम कहाँ से आते हैं और क्या पक्का नहीं है।" },
  en: { h1: "Where the data comes from, and how to use it", title: "Open data: Jio and Airtel prepaid plans, JSON and CSV", description: "Download every Jio and Airtel prepaid plan as JSON or CSV, free to reuse. See where the prices come from and what is still uncertain." },
};

export async function slugMeta(lang: Lang, slug: string): Promise<Metadata> {
  const { plans, year } = await getData(), list = LISTS.find((l) => l.slug === slug);
  if (list) { const { title, description } = listCopy(list, plans, year, lang); return meta({ lang, to: `/${slug}`, title, description }); }
  if (slug === CHECK) return meta({ lang, to: `/${slug}`, ...CHECK_COPY[lang], image: lang === "hi" ? "/og-check.png" : undefined });
  if (slug === FIND) return meta({ lang, to: `/${slug}`, ...FIND_COPY[lang] });
  if (slug === ABOUT) return meta({ lang, to: `/${slug}`, title: ABOUT_COPY[lang].title, description: ABOUT_COPY[lang].description });
  return {};
}
export const slugs = () => [...LISTS.map((l) => l.slug), FIND, CHECK, ABOUT].map((slug) => ({ slug }));

export async function SlugPage({ lang, slug }: { lang: Lang; slug: string }) {
  const t = T[lang], d = await getData(), { plans, checkedAt, year } = d, to = `/${slug}`;
  if (slug === CHECK) {
    const c = CHECK_COPY[lang];
    return (
      <>
        <JsonLd data={graph([webPage(lang, to, c.title, c.description, checkedAt), crumbs(lang, [[t.checkH, to]])])} />
        <section className="band first"><Checker plans={plans.filter((p) => p.kind === "plan")} lang={lang} site={SITE_URL} heading="h1" />
          <p className="wrap fine how">{lang === "hi"
            ? "हिसाब सीधा है: दाम को दिनों से भाग दो, फिर 28 दिन और 365 दिन का ख़र्च निकालो। सस्ता प्लान तभी दिखता है जब वह उतना या उससे ज़्यादा डेटा दे, और तुम्हारे प्लान में 5G हो तो उसमें भी हो। जो प्लान पूरे भारत में नहीं मिलते, उन्हें नहीं गिना। साथ मिलने वाले ऐप का फ़र्क़ अलग से लिखा है।"
            : "The sum is simple: divide the price by the days, then work out 28 days and 365 days. A cheaper plan only shows if it gives as much data or more, and has 5G if yours does. Plans that are not sold across India are left out. Any app you would lose is named."} {t.checked(day(checkedAt, lang))}.</p>
        </section>
      </>
    );
  }
  if (slug === FIND) {
    const c = FIND_COPY[lang];
    return (
      <>
        <JsonLd data={graph([webPage(lang, to, c.title, c.description, checkedAt), crumbs(lang, [[t.find.go, to]])])} />
        <section className="band first"><Finder plans={plans.filter((p) => p.kind === "plan")} lang={lang} site={SITE_URL} checked={t.checked(day(checkedAt, lang))} /></section>
        <Lists lang={lang} plans={plans} year={year} />
      </>
    );
  }
  if (slug === ABOUT) return <About lang={lang} />;
  const page = LISTS.find((l) => l.slug === slug);
  if (!page) notFound();
  const c = listCopy(page, plans, year, lang);
  return (
    <>
      <JsonLd data={graph([webPage(lang, to, c.title, c.description, checkedAt), crumbs(lang, [[c.name, to]]), itemList(lang, c.h1, c.list)])} />
      <section className="band first"><div className="wrap">
        <h1 className="h">{c.h1}</h1>
        <p className="lead">{c.lead}</p>
        <PlanTable plans={c.list} lang={lang} caption={t.checked(day(checkedAt, lang))} />
      </div></section>
      <Lists lang={lang} plans={plans} year={year} not={slug} />
    </>
  );
}

async function About({ lang }: { lang: Lang }) {
  const t = T[lang], { plans, checks, changes, checkedAt } = await getData(), c = ABOUT_COPY[lang], hi = lang === "hi";
  const unknown = checks.flatMap((x) => x.unknown.map((n) => `${NAME[x.operator]} ${rupees(n)}`)).join(", ");
  return (
    <>
      <JsonLd data={graph([webPage(lang, `/${ABOUT}`, c.title, c.description, checkedAt), crumbs(lang, [[t.trustMore, `/${ABOUT}`]]), dataset(checkedAt, plans.length)])} />
      <section className="band first"><div className="wrap prose">
        <h1 className="h">{c.h1}</h1>
        <p className="lead">{t.trustP}</p>
        <ul className="checks">{checks.map((x) => <li key={x.operator}><b>{NAME[x.operator]}</b> {t.checked(day(x.checkedAt, lang))}. <a href={OFFICIAL[x.operator].source} rel="noopener" target="_blank">{OFFICIAL[x.operator].host}</a></li>)}</ul>
        <h2>{hi ? "क्या पक्का है, क्या नहीं" : "What is certain, and what is not"}</h2>
        <p>{hi
          ? `Jio के प्लान का दाम, दिन, डेटा और SMS सीधे Jio की साइट से पढ़े जाते हैं। Airtel की साइट प्लान की पूरी जानकारी सिर्फ़ Airtel नंबर डालने पर दिखाती है, इसलिए उसके प्लान की जानकारी 30 दिसंबर 2026 को ख़बरों और खुली सूचियों से हाथ से जोड़ी गई। दाम Airtel के अपने पेज से मिलाए जाते हैं। जहाँ दो जगह अलग बात लिखी थी, वह उस प्लान के पन्ने पर लिखा है।`
          : `The price, days, data and SMS of Jio plans are read straight from Jio's site. Airtel's site shows full plan details only after you enter an Airtel number, so those were put together by hand from news reports and public listings on 30 December 2026. Prices are matched with Airtel's own page. Where two sources disagreed, the plan's page says so.`}</p>
        {unknown && <p>{hi ? `ये दाम Airtel की सूची में हैं, पर इनमें क्या मिलता है, यह पक्का नहीं हो पाया, इसलिए नहीं दिखाए: ${unknown}।` : `These prices are on Airtel's list, but what they give could not be confirmed, so they are left out: ${unknown}.`}</p>}
        <p>{hi ? "अगर कभी कोई पेज नहीं खुलता, तो पुराना डेटा रहता है और ऊपर की तारीख़ भी पुरानी ही रहती है। तारीख़ तभी बदलती है जब पेज सच में पढ़ा गया हो।" : "If a page cannot be read, the old data stays and so does the old date. The date only moves when a page has really been read."}</p>
        <h2>{hi ? "डेटा ले जाओ" : "Take the data"}</h2>
        <p>{hi ? `${plans.length} प्लान और पैक, किसी चाबी या लॉगिन के बिना।` : `${plans.length} plans and packs, with no key and no sign-in.`}</p>
        <p className="acts"><a className="button" href="/data/plans.json">plans.json</a><a className="button" href="/data/plans.csv">plans.csv</a></p>
        <p>{hi ? <>रोमिंग, विदेश कॉल, JioPhone, JioBharat, टॉप-अप समेत हर पैक <a href="/api/plans">API</a> में है। छाँटना हो तो पता ऐसे लिखो: <a href="/api/plans?operator=jio&group=roaming"><code>/api/plans?operator=jio&amp;group=roaming</code></a>. Airtel के रोमिंग और टॉप-अप पैक अभी इसमें नहीं हैं।</> : <>The <a href="/api/plans">API</a> has every pack we know, including Jio's roaming, calls abroad, JioPhone, JioBharat and top-ups. To filter, write the address like this: <a href="/api/plans?operator=jio&group=roaming"><code>/api/plans?operator=jio&amp;group=roaming</code></a>. Airtel's roaming and top-up packs are not in it yet.</>}</p>
        <p>{hi ? <>लाइसेंस <a href={LICENCE} rel="license noopener">CC BY 4.0</a> है: कहीं भी लगाओ, बेचो, बदलो, बस “Sahi Recharge” का नाम और लिंक दे देना।</> : <>The licence is <a href={LICENCE} rel="license noopener">CC BY 4.0</a>: use it, change it, sell things built on it, just credit “Sahi Recharge” with a link.</>}</p>
        <h2>{hi ? "AI के लिए" : "For AI assistants"}</h2>
        <p>{hi ? <>ChatGPT, Claude, Gemini, Perplexity या कोई भी AI इस साइट को खोज सकता है, पढ़ सकता है और जवाब में इस्तेमाल कर सकता है। पूरी साइट का सार <a href="/llms.txt">llms.txt</a> में है।</> : <>ChatGPT, Claude, Gemini, Perplexity and any other assistant may search this site, read it and use it in answers. A summary of the whole site is in <a href="/llms.txt">llms.txt</a>.</>}</p>
        <h2>{t.changes}</h2>
        {changes.length === 0 ? <p>{t.noChanges}</p> : <ul className="checks">{changes.map((x) => <li key={x.text + x.at}><b>{day(x.at, lang)}</b> {noteOf(x.text, lang)}</li>)}</ul>}
      </div></section>
    </>
  );
}

// One plan

/** As many of the sentences, in order, as a search result has room for. */
const fit = (parts: (string | undefined)[]) => parts.reduce<string>((s, x) => (x && `${s} ${x}`.trim().length <= 158 ? `${s} ${x}`.trim() : s), "");
const planCopy = (p: Plan, lang: Lang) => {
  const n = `${NAME[p.operator]} ${rupees(p.price)}`, l = lastsFor(p, lang), g = dataOf(p, lang);
  return lang === "hi"
    ? { title: `${n} प्लान: ${l}, ${g}, सारी कॉल फ़्री`, description: fit([`${n} वाला रिचार्ज ${l} चलता है: ${gives(p, lang)}।`, `28 दिन का ${rupees(per28(p))}, साल का ${rupees(perYear(p))}।`, "इससे सस्ता क्या है, यह देखो।", p.sms && `साथ में ${smsOf(p, lang)}।`, "Jio और Airtel के मिलते-जुलते प्लान आमने-सामने।"]) }
    : { title: `${n} plan: ${l}, ${g}, free calls`, description: fit([`The ${n} recharge lasts ${l}: ${gives(p, lang)}.`, `${rupees(per28(p))} for 28 days, ${rupees(perYear(p))} a year.`, "See what is cheaper.", p.sms && `Includes ${smsOf(p, lang)}.`, "Compared side by side with its closest rival."]) };
};
const find = async (key: string) => (await getData()).plans.find((p) => p.key === key && p.kind === "plan");
export const planKeys = async () => (await getData()).plans.filter((p) => p.kind === "plan").map(({ key }) => ({ key }));
export async function planMeta(lang: Lang, key: string): Promise<Metadata> {
  const p = await find(key);
  return p ? meta({ lang, to: `/plans/${key}`, ...planCopy(p, lang), image: `/og/${lang}-${key}.png` }) : {};
}

export async function PlanPage({ lang, planKey }: { lang: Lang; planKey: string }) {
  const t = T[lang], hi = lang === "hi", { plans, checkedAt } = await getData(), p = await find(planKey);
  if (!p) notFound();
  const c = planCopy(p, lang), to = `/plans/${p.key}`, op = NAME[p.operator], v = judge(plans, p), whose = OFFICIAL[p.operator];
  const nearby = cheapest(plans.filter((x) => usual(x) && x.key !== p.key && x.key !== v.better?.key && Math.abs(x.days - p.days) <= Math.max(8, p.days * 0.15)))
    .sort((a, b) => Math.abs((gbPerDay(a) === Infinity ? 5 : gbPerDay(a)) - (gbPerDay(p) === Infinity ? 5 : gbPerDay(p))) - Math.abs((gbPerDay(b) === Infinity ? 5 : gbPerDay(b)) - (gbPerDay(p) === Infinity ? 5 : gbPerDay(p)))).slice(0, 5);
  const times = Math.ceil(365 / p.days), note = noteOf([p.where, p.note].filter(Boolean).join(" "), lang);
  const other = rival(plans, p), [left, right] = p.operator === "jio" ? [p, other] : [other, p], both = tags(left, right, lang);
  return (
    <>
      <JsonLd data={graph([webPage(lang, to, c.title, c.description, checkedAt, { about: { "@id": `${SITE_URL}${planPath(lang, p.key)}#plan` } }), crumbs(lang, [[t.all(op), `/${p.operator}-recharge-plans`], [`${op} ${rupees(p.price)}`, to]]), service(lang, p)])} />
      <section className="hero">
        <div className="wrap ask">
          <h1>{`${op} ${rupees(p.price)}: ${lastsFor(p, lang)}`}</h1>
          <p className="lead">{gives(p, lang)}. {t.like(NAME[other.operator])}</p>
        </div>
        <Fight a={left} b={right} lang={lang} />
        <div className="wrap acts">
          <Share label={t.send} saved={t.saved} text={`${op} ${rupees(p.price)} = ${lastsFor(p, lang)}. ${gives(p, lang)}. ${cost(p, lang)}.`}
            card={{ title: `${op} ${rupees(p.price)}`, sub: `${lastsFor(p, lang)}, ${dataOf(p, lang)}`, sides: [left, right].map((x, i) => ({ who: x.operator, name: NAME[x.operator], big: rupees(x.price), tag: both[i].text, win: both[i].win, line: lastsFor(x, lang) })), url: `${SITE_URL}${planPath(lang, p.key)}`, brand: t.brand }} />
          <a className="button" href={whose.buy} target="_blank" rel="noopener">{t.buy(whose.host)}</a>
          <p className="fine">{note && <><b>{t.note}:</b> {note} </>}{t.checked(day(checkedAt, lang))}.</p>
        </div>
      </section>
      <section className="band"><div className="wrap split">
        <h2 className="h">{t.maths}</h2>
        <div>
          <dl className="sums">{([[t.perDay, p.price / p.days], [t.per28, per28(p)], [t.perYear, perYear(p)]] as const).map(([k, n], i) => <div key={k}><dt>{k}</dt><dd>{i === 0 ? `₹${n.toFixed(2)}` : rupees(n)}</dd></div>)}</dl>
          <p>{p.days >= 365
            ? (hi ? "साल में एक ही बार रिचार्ज।" : "One recharge covers the year.")
            : hi ? `पूरा साल चलाने के लिए ${times} बार रिचार्ज कराना पड़ेगा।` : `Keeping it going for a full year takes ${times} recharges.`} {v.better
            ? <>{t.better}: <Link href={planPath(lang, v.better.key)}>{NAME[v.better.operator]} {rupees(v.better.price)}</Link>, {lastsFor(v.better, lang)}, {gives(v.better, lang)}, {cost(v.better, lang)}. {v.lose.length > 0 && t.lose(v.lose.join(", "))}</>
            : t.bestP}</p>
        </div>
      </div></section>
      {nearby.length > 0 && <section className="band"><div className="wrap split">
        <h2 className="h">{t.similar}</h2>
        <div>
          <ul className="near-list">{nearby.map((x) => <li key={x.key}><Link href={planPath(lang, x.key)}><b>{NAME[x.operator]} {rupees(x.price)}</b><span>{lastsFor(x, lang)}</span><span>{dataOf(x, lang)}</span><span>{cost(x, lang)}</span></Link></li>)}</ul>
          <p><Link href={path(lang, `/${p.operator}-recharge-plans`)}>{t.all(op)}</Link></p>
        </div>
      </div></section>}
    </>
  );
}

export function Missing({ lang }: { lang: Lang }) {
  const t = T[lang];
  return <section className="band first"><div className="wrap"><h1 className="h">{t.missing}</h1><p className="lead">{t.missingP}</p><p className="acts"><Link className="button" href={path(lang)}>{t.back}</Link></p></div></section>;
}
/** The shape of a page that is on its way. */
export function Bones({ hero = false }: { hero?: boolean }) {
  const lines = Array.from({ length: hero ? 6 : 8 }, (_, i) => <i key={i} className="bone row" />);
  return (
    <section className="band first bones" aria-busy="true">
      <div className="wrap"><i className="bone title" /><i className="bone text" /></div>
      {hero && <div className="fight"><i className="bone half" /><i className="bone half" /></div>}
      <div className="wrap">{lines}</div>
    </section>
  );
}
