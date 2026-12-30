/** The one place the address lives. Set SITE_URL on the host when a domain is bought. */
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export type Lang = "hi" | "en";
export const LANGS = ["hi", "en"] as const;
export const HOURLY = 3600;

/** Hindi lives at the root, English under /en. */
export const path = (lang: Lang, to = "/") => (lang === "hi" ? to : to === "/" ? "/en" : `/en${to}`);
export const planPath = (lang: Lang, key: string) => path(lang, `/plans/${key}`);
