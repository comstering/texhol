import type { Metadata } from "next";
import { LogoutButton } from "@/components/auth/logout-button";
import { GameBoard } from "@/components/staff/game-board";
import { TopBar } from "@/components/ui/top-bar";
import { staffQuery } from "@/lib/api/server";
import { GAME_TABS } from "@/lib/staff/game";

export const metadata: Metadata = {
  title: "게임 운영 | TEXHOL",
  robots: { index: false, follow: false },
};

/** S-03 게임 운영. 로그인 확인과 매장은 서버에서, 게임은 브라우저에서 읽는다. */
export default async function GamePage({ params, searchParams }: PageProps<"/staff/games/[id]">) {
  const { id } = await params;
  const { tab } = await searchParams;
  const shownTab = GAME_TABS.find((item) => item === tab);
  // 로그인 뒤 보던 탭으로 돌아온다.
  const path = `/staff/games/${encodeURIComponent(id)}${shownTab ? `?tab=${shownTab}` : ""}`;
  const { me } = await staffQuery<{ me: { store: { name: string } } }>(
    path,
    "query Me { me { store { name } } }",
  );

  return (
    <>
      <TopBar
        title={me.store.name}
        back={{ href: "/staff", label: "오늘 운영으로" }}
        action={<LogoutButton />}
      />
      {/* key: 게임을 바꾸면 검색어와 읽은 값을 새로 시작한다. */}
      <GameBoard key={id} id={id} />
    </>
  );
}
