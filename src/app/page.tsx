import type { Metadata } from "next";
import { PublicFooter } from "@/components/public/public-footer";
import { StoreFinder } from "@/components/public/store-finder";
import { TopBar } from "@/components/ui/top-bar";
import { getPublicStores } from "@/lib/api/public";
import { siteUrl } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const canonical = siteUrl("/");
  return {
    title: "홀덤펍 지점 찾기 | TEXHOL",
    description: "지역과 이름으로 홀덤펍 지점을 찾고 오늘 게임을 확인하세요.",
    alternates: canonical ? { canonical } : undefined,
  };
}

export default async function StoresPage() {
  const stores = await getPublicStores();

  return (
    <>
      <TopBar title="지점 찾기" brand />
      <main className="mx-auto max-w-[1240px] px-4 pt-4">
        <StoreFinder stores={stores} />
      </main>
      <PublicFooter />
    </>
  );
}
