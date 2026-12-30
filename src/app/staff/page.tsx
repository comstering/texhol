import type { Metadata } from "next";
import { LogoutButton } from "@/components/auth/logout-button";
import { TodayBoard } from "@/components/staff/today-board";
import { StaffNav } from "@/components/ui/staff-nav";
import { TopBar } from "@/components/ui/top-bar";
import { staffQuery } from "@/lib/api/server";
import type { Role } from "@/lib/domain";

export const metadata: Metadata = {
  title: "오늘 운영 | TEXHOL",
  robots: { index: false, follow: false },
};

/** S-02 오늘 운영. 로그인 확인과 매장은 서버에서, 목록은 브라우저에서 읽는다. */
export default async function StaffPage() {
  const { me } = await staffQuery<{ me: { role: Role; store: { name: string } } }>(
    "/staff",
    "query Me { me { role store { name } } }",
  );

  return (
    <>
      <TopBar title={me.store.name} action={<LogoutButton />} />
      <StaffNav role={me.role} />
      <TodayBoard role={me.role} />
    </>
  );
}
