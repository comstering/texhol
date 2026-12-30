import type { Metadata } from "next";
import { LogoutButton } from "@/components/auth/logout-button";
import { ReportBoard } from "@/components/staff/report-board";
import { StaffNav } from "@/components/ui/staff-nav";
import { TopBar } from "@/components/ui/top-bar";
import { staffQuery } from "@/lib/api/server";
import type { Role } from "@/lib/domain";
import { parseDateParam } from "@/lib/format";

export const metadata: Metadata = {
  title: "영업일 현황 | TEXHOL",
  robots: { index: false, follow: false },
};

/** S-04 영업일 현황. 로그인 확인과 매장은 서버에서, 합계는 브라우저에서 읽는다. */
export default async function ReportPage({ searchParams }: PageProps<"/staff/report">) {
  const { date } = await searchParams;
  const shown = typeof date === "string" ? parseDateParam(date) : null;
  // 로그인 뒤 보던 날짜로 돌아온다.
  const { me } = await staffQuery<{ me: { role: Role; store: { name: string } } }>(
    shown ? `/staff/report?date=${shown}` : "/staff/report",
    "query Me { me { role store { name } } }",
  );

  return (
    <>
      <TopBar title={me.store.name} action={<LogoutButton />} />
      <StaffNav role={me.role} />
      <ReportBoard role={me.role} />
    </>
  );
}
