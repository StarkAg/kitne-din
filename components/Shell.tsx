import { Khand, Mukta } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { ABOUT, CHECK, FIND, LISTS, listCopy } from "@/lib/pages";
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
              <Link href={path(lang, `/${FIND}`)}>{t.find.nav}</Link>
              <Link href={path(lang, `/${CHECK}`)}>{t.nav.check}</Link>
              <LangLink lang={lang} name={t.other} />
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap">
            <div><Link className="brand" href={path(lang)}>{t.brand}</Link><p>{t.notOurs}</p><p>{t.checked(day(checkedAt, lang))}</p>
              <a className="credit" href="https://github.com/StarkAg/sahi-recharge" rel="author noopener" target="_blank">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg>
                {t.madeBy}
              </a></div>
            <ul>{LISTS.map((l) => <li key={l.slug}><Link href={path(lang, `/${l.slug}`)}>{listCopy(l, plans, year, lang).name}</Link></li>)}</ul>
            <ul>
              <li><Link href={path(lang, `/${FIND}`)}>{t.find.go}</Link></li>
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
