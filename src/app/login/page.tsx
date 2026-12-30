import type { Metadata } from "next";
import { LoginScreen } from "@/components/auth/login-screen";
import { safeNext } from "@/lib/auth";

export const metadata: Metadata = {
  title: "로그인 | TEXHOL",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;

  return <LoginScreen next={safeNext(next)} />;
}
