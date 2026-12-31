import type { Metadata } from "next";
import { LogoutButton } from "@/components/auth/logout-button";
import { AccountBoard } from "@/components/staff/account-board";
import { OwnerOnly } from "@/components/staff/owner-only";
import { StaffNav } from "@/components/ui/staff-nav";
import { TopBar } from "@/components/ui/top-bar";
import { staffQuery } from "@/lib/api/server";
import type { Role } from "@/lib/domain";

export const metadata: Metadata = {
  title: "매장·계정 | TEXHOL",
  robots: { index: false, follow: false },
};

/** S-06 매장·계정(점장). 로그인과 역할 확인은 서버에서, 목록은 브라우저에서 읽는다. */
export default async function StoreSettingsPage() {
  const { me } = await staffQuery<{ me: { role: Role } }>(
    "/staff/settings/store",
    "query Me { me { role } }",
  );
  if (me.role !== "OWNER") return <OwnerOnly />;

  return (
    <>
      <TopBar title="매장·계정" action={<LogoutButton />} />
      <StaffNav role={me.role} />
      <AccountBoard />
    </>
  );
}
