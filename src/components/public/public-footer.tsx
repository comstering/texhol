import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="flex flex-wrap justify-center gap-x-5 gap-y-1 px-4 pt-4 pb-[max(32px,env(safe-area-inset-bottom))] text-sm text-ink-2">
      <Link href="/privacy" className="inline-flex min-h-11 items-center underline underline-offset-3">
        개인정보처리방침
      </Link>
      <Link href="/login" className="inline-flex min-h-11 items-center underline underline-offset-3">
        매장 스태프 로그인
      </Link>
    </footer>
  );
}
