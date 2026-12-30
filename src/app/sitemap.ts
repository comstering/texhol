import type { MetadataRoute } from "next";
import { getPublicStores } from "@/lib/api/public";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

/** 공개 페이지만 넣는다. 공개 주소가 없으면 비운다. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteUrl("/")) return [];
  const stores = await getPublicStores();
  return [
    "/",
    "/privacy",
    ...stores.map((store) => `/stores/${encodeURIComponent(store.id)}`),
  ].map((path) => ({ url: siteUrl(path)! }));
}
