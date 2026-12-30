import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "TEXHOL - 홀덤펍 예약 관리 시스템",
  description: "전국 홀덤펍 실시간 예약 및 매장 관리 시스템",
};

const RootLayout: React.FC<Readonly<{
  children: React.ReactNode;
}>> = ({ children }) => {
  return (
    <html lang="ko">
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
};

export default RootLayout;
