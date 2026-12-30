import type { NextConfig } from "next";

/** Every other address of the site forwards to the real one, so people and Google only ever see one. */
const SITE = process.env.SITE_URL?.replace(/\/$/, "");
const home = SITE ? new URL(SITE).host : "";
const others = home ? ["kitne-din-production.up.railway.app", `www.${home}`].filter((host) => host !== home && !home.endsWith(".railway.app")) : [];

const config: NextConfig = {
  poweredByHeader: false,
  experimental: { globalNotFound: true },
  async redirects() {
    return others.map((host) => ({ source: "/:path*", has: [{ type: "host" as const, value: host.replaceAll(".", "\\.") }], destination: `${SITE}/:path*`, permanent: true }));
  },
  async headers() {
    return [
      ...["/data/:file*", "/api/:path*"].map((source) => ({ source, headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] })),
      { source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
    ];
  },
};
export default config;
