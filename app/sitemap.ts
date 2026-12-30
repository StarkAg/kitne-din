import type { MetadataRoute } from "next";
import { ABOUT, CHECK, FIND, LISTS } from "@/lib/pages";
import { getData } from "@/lib/plans";
import { LANGS, SITE_URL, path } from "@/lib/site";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { plans, checkedAt } = await getData();
  const pages = ["/", ...LISTS.map((l) => `/${l.slug}`), `/${FIND}`, `/${CHECK}`, `/${ABOUT}`, ...plans.filter((p) => p.kind === "plan").map((p) => `/plans/${p.key}`)];
  const full = (to: string) => `${SITE_URL}${to === "/" ? "" : to}`;
  return pages.flatMap((to) => LANGS.map((lang) => ({
    url: full(path(lang, to)), lastModified: new Date(checkedAt), alternates: { languages: { "hi-IN": full(path("hi", to)), "en-IN": full(path("en", to)) } },
  })));
}
