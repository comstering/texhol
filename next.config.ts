import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  experimental: {
    // 아이콘 배럴에서 쓰는 것만 읽는다.
    optimizePackageImports: ["@phosphor-icons/react/ssr"],
  },
};

export default nextConfig;
