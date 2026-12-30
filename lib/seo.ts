import type { Metadata } from "next";
import type { Plan } from "@/convex/shape";
import { SITE_URL, path, planPath, type Lang } from "./site";
import { NAME, OFFICIAL, T, gives, isoDay, lastsFor, rupees } from "./words";

type Node = Record<string, unknown>;
const abs = (to: string) => `${SITE_URL}${to === "/" ? "" : to}`;
const LOCALE = { hi: "hi-IN", en: "en-IN" } as const;
export const LICENCE = "https://creativecommons.org/licenses/by/4.0/";

export function meta({ lang, to, title, description, image }: { lang: Lang; to: string; title: string; description: string; image?: string }): Metadata {
  const url = abs(path(lang, to)), img = { url: image ?? (lang === "hi" ? "/og.png" : "/og-en.png"), width: 1200, height: 630, alt: title };
  return {
    metadataBase: new URL(SITE_URL), title, description,
    alternates: { canonical: url, languages: { "hi-IN": abs(path("hi", to)), "en-IN": abs(path("en", to)), "x-default": abs(path("hi", to)) }, types: { "application/json": `${SITE_URL}/data/plans.json` } },
    robots: "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
    openGraph: { type: "website", url, title, description, siteName: T[lang].brand, locale: LOCALE[lang].replace("-", "_"), alternateLocale: LOCALE[lang === "hi" ? "en" : "hi"].replace("-", "_"), images: [img] },
    twitter: { card: "summary_large_image", title, description, images: [img] },
    icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/icon-512.png", sizes: "512x512", type: "image/png" }], apple: "/apple-touch-icon.png" },
    other: { "geo.region": "IN", "geo.placename": "India" },
  };
}

const ORG = `${SITE_URL}/#organization`, SITE = `${SITE_URL}/#website`, DATASET = `${SITE_URL}/about-the-data#dataset`;
/** The two nodes every page carries, plus only what that page is. */
export const graph = (nodes: Node[]) => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": SITE, url: SITE_URL, name: "Sahi Recharge", alternateName: ["सही रिचार्ज", "SahiRecharge"], inLanguage: ["hi-IN", "en-IN"], publisher: { "@id": ORG } },
    { "@type": "Organization", "@id": ORG, name: "Sahi Recharge", alternateName: "सही रिचार्ज", url: SITE_URL, logo: `${SITE_URL}/icon-512.png`, areaServed: { "@type": "Country", name: "India" }, knowsAbout: ["Jio prepaid recharge plans", "Airtel prepaid recharge plans", "Mobile recharge validity"] },
    ...nodes,
  ],
});
export const webPage = (lang: Lang, to: string, title: string, description: string, checkedAt: number, extra: Node = {}): Node => ({
  "@type": "WebPage", "@id": `${abs(path(lang, to))}#page`, url: abs(path(lang, to)), name: title, description, inLanguage: LOCALE[lang], isPartOf: { "@id": SITE }, dateModified: isoDay(checkedAt), ...extra,
});
export const crumbs = (lang: Lang, trail: [string, string][]): Node => ({
  "@type": "BreadcrumbList",
  itemListElement: [[T[lang].home, "/"] as [string, string], ...trail].map(([name, to], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path(lang, to)) })),
});
export const itemList = (lang: Lang, name: string, plans: Plan[]): Node => ({
  "@type": "ItemList", name, numberOfItems: plans.length,
  itemListElement: plans.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: `${NAME[p.operator]} ${rupees(p.price)}, ${lastsFor(p, lang)}`, ...(p.kind === "plan" && { url: abs(planPath(lang, p.key)) }) })),
});
export const faqPage = (lang: Lang, list: { q: string; a: string }[]): Node => ({
  "@type": "FAQPage", inLanguage: LOCALE[lang], mainEntity: list.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});
/** A recharge is a service the operator sells. This site only describes it, so the offer points at the operator. */
export const service = (lang: Lang, p: Plan): Node => ({
  "@type": "Service", "@id": `${abs(planPath(lang, p.key))}#plan`, name: `${NAME[p.operator]} ${rupees(p.price)}`, serviceType: "Prepaid mobile recharge", description: `${lastsFor(p, lang)}, ${gives(p, lang)}`,
  provider: { "@type": "Organization", name: NAME[p.operator], url: `https://www.${OFFICIAL[p.operator].host}` }, areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: p.price, priceCurrency: "INR", url: OFFICIAL[p.operator].buy },
});
export const dataset = (checkedAt: number, count: number): Node => ({
  "@type": "Dataset", "@id": DATASET, name: "Jio and Airtel prepaid recharge plans", url: `${SITE_URL}/about-the-data`,
  description: `Price, validity, data, SMS, 5G and bundled apps for ${count} Jio and Airtel prepaid plans and data packs sold in India. Checked against the operators' own pages.`,
  license: LICENCE, isAccessibleForFree: true, creator: { "@id": ORG }, dateModified: isoDay(checkedAt), spatialCoverage: "India",
  keywords: ["Jio", "Airtel", "prepaid", "recharge", "India", "mobile plans"], variableMeasured: ["price", "days", "data", "gb", "sms", "fiveG", "apps"],
  distribution: [["application/json", "/data/plans.json"], ["text/csv", "/data/plans.csv"], ["application/json", "/api/plans"]].map(([encodingFormat, to]) => ({ "@type": "DataDownload", encodingFormat, contentUrl: `${SITE_URL}${to}` })),
});
