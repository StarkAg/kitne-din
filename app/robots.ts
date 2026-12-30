import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Everyone may read everything. The AI crawlers are named so the answer is plain to them too. */
const AI = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "GoogleOther", "Applebot", "Applebot-Extended", "Bingbot", "Amazonbot", "Meta-ExternalAgent", "Meta-ExternalFetcher", "DuckAssistBot", "MistralAI-User", "CCBot", "cohere-ai", "Bytespider", "YouBot"];
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }, { userAgent: AI, allow: "/" }], sitemap: `${SITE_URL}/sitemap.xml` };
}
