import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  experimental: { globalNotFound: true },
  async headers() {
    return [
      ...["/data/:file*", "/api/:path*"].map((source) => ({ source, headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] })),
      { source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
    ];
  },
};
export default config;
