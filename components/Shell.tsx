import { Khand, Mukta } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { ABOUT, CHECK, LISTS, listCopy } from "@/lib/pages";
import { getData } from "@/lib/plans";
import { path, type Lang } from "@/lib/site";
import { T, day } from "@/lib/words";
import { LangLink } from "./LangLink";
import "@/app/globals.css";

const khand = Khand({ subsets: ["devanagari", "latin"], weight: "700", display: "swap", variable: "--khand" });
const mukta = Mukta({ subsets: ["devanagari", "latin"], weight: ["500", "700"], display: "swap", variable: "--mukta" });

export async function Shell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = T[lang], { plans, checkedAt, year } = await getData();
  return (
    <html lang={lang === "hi" ? "hi-IN" : "en-IN"} className={`${khand.variable} ${mukta.variable}`}>
      <body>
        <header className="top">
          <div className="wrap">
            <Link className="brand" href={path(lang)}>{t.brand}</Link>
            <nav aria-label={t.brand}>
              <Link className="wide" href={path(lang, "/jio-recharge-plans")}>Jio</Link>
              <Link className="wide" href={path(lang, "/airtel-recharge-plans")}>Airtel</Link>
              <Link className="wide" href={path(lang, "/calls-only-plans")}>{t.nav.calls}</Link>
              <Link href={path(lang, `/${CHECK}`)}>{t.nav.check}</Link>
              <LangLink lang={lang} name={t.other} />
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap">
            <div><Link className="brand" href={path(lang)}>{t.brand}</Link><p>{t.notOurs}</p><p>{t.checked(day(checkedAt, lang))}</p></div>
            <ul>{LISTS.map((l) => <li key={l.slug}><Link href={path(lang, `/${l.slug}`)}>{listCopy(l, plans, year, lang).name}</Link></li>)}</ul>
            <ul>
              <li><Link href={path(lang, `/${CHECK}`)}>{t.checkH}</Link></li>
              <li><Link href={path(lang, `/${ABOUT}`)}>{t.trustMore}</Link></li>
              <li><a href="/data/plans.json">plans.json</a></li>
              <li><a href="/data/plans.csv">plans.csv</a></li>
              <li><a href="/llms.txt">llms.txt</a></li>
            </ul>
          </div>
        </footer>
      </body>
    </html>
  );
}
export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
