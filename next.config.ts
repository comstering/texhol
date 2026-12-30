import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // 메타데이터를 늘 <head>에 넣는다. 본문과 같은 조회를 쓰므로 더 느려지지 않는다.
  htmlLimitedBots: /.*/,
  experimental: {
    // 아이콘 배럴에서 쓰는 것만 읽는다.
    optimizePackageImports: ["@phosphor-icons/react/ssr"],
  },
};

export default nextConfig;
