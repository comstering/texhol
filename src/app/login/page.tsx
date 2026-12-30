import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { TopBar } from "@/components/ui/top-bar";
import { safeNext } from "@/lib/auth";

export const metadata: Metadata = {
  title: "로그인 | TEXHOL",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;

  return (
    <>
      <TopBar title="로그인" back={{ href: "/", label: "지점 찾기로" }} />
      <main className="mx-auto w-full max-w-110 px-4 py-6">
        <LoginForm next={safeNext(next)} />
      </main>
    </>
  );
}
