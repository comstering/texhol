import type { Metadata } from "next";
import { LogoutButton } from "@/components/auth/logout-button";
import { TopBar } from "@/components/ui/top-bar";
import { staffQuery } from "@/lib/api/server";
import { formatBusinessDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "오늘 운영 | TEXHOL",
  robots: { index: false, follow: false },
};

/** S-02. 지금은 로그인 확인과 머리까지다. 게임 목록과 동작은 다음 작업에서 만든다. */
export default async function StaffPage() {
  const { me, businessDay } = await staffQuery<{
    me: { store: { name: string } };
    businessDay: { date: string };
  }>("/staff", "query Today { me { store { name } } businessDay { date } }");

  return (
    <>
      <TopBar title={me.store.name} action={<LogoutButton />} />
      <main className="mx-auto w-full max-w-310 px-4 py-5">
        <h2 className="text-xl font-bold">{formatBusinessDate(businessDay.date)} 영업</h2>
        <p className="mt-1 text-sm text-ink-2">새벽 6시 전까지 같은 영업일이에요.</p>
      </main>
    </>
  );
}
