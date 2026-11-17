import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.VERCEL ? undefined : "standalone",
  poweredByHeader: false,
  serverExternalPackages: ["@libsql/client"],
  outputFileTracingIncludes: {
    "/*": ["./db/schema.sql"],
  },
  outputFileTracingExcludes: {
    "/*": ["./data/**"],
  },
};

export default nextConfig;
