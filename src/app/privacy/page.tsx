import type { Metadata } from "next";
import { connection } from "next/server";
import { PublicFooter } from "@/components/public/public-footer";
import { TopBar } from "@/components/ui/top-bar";
import { siteUrl } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const canonical = siteUrl("/privacy");
  return {
    title: "개인정보처리방침 | TEXHOL",
    description: "TEXHOL이 수집하는 항목과 보관 기간을 안내합니다.",
    alternates: canonical ? { canonical } : undefined,
  };
}

export default function PrivacyPage() {
  return (
    <>
      <TopBar title="개인정보처리방침" back={{ href: "/", label: "지점 찾기로" }} />
      <main className="mx-auto max-w-[640px] px-4 pt-4 [&_h2]:mt-5 [&_h2]:mb-1 [&_h2]:text-[17px] [&_h2]:font-bold">
        <h2>수집 항목</h2>
        <p>닉네임, 예약·참가 기록을 수집합니다. 실명과 전화번호는 받지 않습니다.</p>
        <h2>보관 기간</h2>
        <p>예약·참가 기록은 1년 보관합니다.</p>
        <h2>문의</h2>
        {/* 운영자·연락처는 사용자가 정해야 하는 값이다. 배포 전에 채운다. */}
        <p>문의처는 아직 정해지지 않았습니다.</p>
      </main>
      <PublicFooter />
    </>
  );
}
