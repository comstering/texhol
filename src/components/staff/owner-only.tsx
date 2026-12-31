import Link from "next/link";
import { Lock } from "@phosphor-icons/react/ssr";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { TopBar } from "@/components/ui/top-bar";

/** 스태프가 점장 화면을 직접 열었을 때. 서버도 조회와 저장을 거부한다. */
export function OwnerOnly() {
  return (
    <>
      <TopBar title="권한 없음" back={{ href: "/staff", label: "오늘 운영" }} />
      <main className="mx-auto w-full max-w-310 px-4 py-5">
        <EmptyState
          icon={<Lock aria-hidden />}
          title="점장만 볼 수 있어요"
          description="설정이 필요하면 점장에게 요청해 주세요."
        >
          <Link href="/staff" className={buttonVariants({ variant: "primary" })}>
            오늘 운영으로
          </Link>
        </EmptyState>
      </main>
    </>
  );
}
