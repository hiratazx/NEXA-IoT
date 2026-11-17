import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.VERCEL ? undefined : "standalone",
  poweredByHeader: false,
  serverExternalPackages: ["pg"],
  outputFileTracingIncludes: {
    "/*": ["./db/schema.sql"],
  },
  outputFileTracingExcludes: {
    "/*": ["./data/**"],
  },
};

export default nextConfig;
