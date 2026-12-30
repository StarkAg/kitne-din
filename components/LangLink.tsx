"use client";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/site";

/** The same page in the other language. A plain link, because the two languages have separate page shells. */
export function LangLink({ lang, name }: { lang: Lang; name: string }) {
  const at = usePathname();
  const to = lang === "hi" ? (at === "/" ? "/en" : `/en${at}`) : at.replace(/^\/en/, "") || "/";
  return <a href={to} hrefLang={lang === "hi" ? "en-IN" : "hi-IN"} lang={lang === "hi" ? "en" : "hi"}>{name}</a>;
}
