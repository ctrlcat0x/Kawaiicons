import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/catalog-assets/**": ["./data/catalog/*.json.gz"],
  },
}

export default nextConfig
