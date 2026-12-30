import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gallery } from "./gallery";

export const metadata: Metadata = {
  title: "공통 컴포넌트 | TEXHOL",
  robots: { index: false, follow: false },
};

// 환경 변수를 빌드 때가 아니라 요청 때 읽는다.
export const dynamic = "force-dynamic";

/** 개발 확인용. ENABLE_UI_GALLERY가 없으면 404다. */
export default function UiGalleryPage() {
  if (!process.env.ENABLE_UI_GALLERY) notFound();
  return <Gallery />;
}
