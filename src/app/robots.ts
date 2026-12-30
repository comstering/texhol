import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

/** 스태프 화면은 noindex로 막는다. 여기서 차단하면 noindex를 읽지 못한다. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: siteUrl("/sitemap.xml") ?? undefined,
  };
}
