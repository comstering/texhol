import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Moon, WarningCircle } from "@phosphor-icons/react/ssr";
import { PublicFooter } from "@/components/public/public-footer";
import { StorePhoto } from "@/components/public/store-photo";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, Notice } from "@/components/ui/feedback";
import { StatusPill } from "@/components/ui/status-pill";
import { TopBar } from "@/components/ui/top-bar";
import { getPublicStore } from "@/lib/api/public";
import {
  httpUrl,
  sortTodayGames,
  storeDescription,
  storeTitle,
  type StoreDetail,
} from "@/lib/public/stores";
import { siteUrl } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

const pagePath = (id: string) => `/stores/${encodeURIComponent(id)}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const store = await getPublicStore((await params).id);
  if (!store) return { title: "페이지를 찾을 수 없어요 | TEXHOL" };

  const canonical = siteUrl(pagePath(store.id));
  return {
    title: storeTitle(store.name, store.location),
    description: storeDescription(store.name, store.location),
    alternates: canonical ? { canonical } : undefined,
  };
}

/** 지점 구조화 데이터(AC-165) */
function localBusiness(store: StoreDetail) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: store.name,
    image: httpUrl(store.imageUrl) ?? undefined,
    address: store.address ?? undefined,
    url: siteUrl(pagePath(store.id)) ?? undefined,
  }).replace(/</g, "\\u003c");
}

export default async function StorePage({ params }: Props) {
  const store = await getPublicStore((await params).id);
  if (!store) notFound();

  const games = sortTodayGames(store.todayGames);
  const reservationUrl = httpUrl(store.reservationUrl);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: localBusiness(store) }} />
      <TopBar title={store.name} back={{ href: "/", label: "지점 찾기로" }} />

      <main className="mx-auto max-w-[640px] px-4 pt-4">
        <StorePhoto
          storeName={store.name}
          url={store.imageUrl}
          width={640}
          height={360}
          priority
          className="aspect-video w-full rounded-control tab:aspect-auto tab:h-60"
        />
        <p className="mt-4 font-bold">{store.location}</p>
        {store.address ? <p className="text-ink-2">{store.address}</p> : null}

        <div className="mt-3">
          <Notice icon={<WarningCircle weight="bold" aria-hidden />}>
            19세 미만은 출입·고용이 제한돼요.
          </Notice>
        </div>

        <section className="mt-6">
          <h2 className="mb-2 text-xl font-bold">오늘 게임</h2>
          {games.length > 0 ? (
            <ul className="divide-y divide-line rounded-surface bg-surface">
              {games.map((game) => (
                <li
                  key={game.id}
                  className={`grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 p-3.5 ${game.status === "CLOSED" ? "text-ink-2" : ""}`}
                >
                  <p className="text-lg font-extrabold tracking-tight">
                    <span className="sr-only">시작 </span>
                    {game.startTime}
                  </p>
                  <div className="min-w-0">
                    <p className="truncate font-bold">
                      {game.name} {game.round}부
                    </p>
                    <p className="text-ink-2">
                      {game.minPlayers ? `최소 ${game.minPlayers}명` : "최소 인원 없음"}
                    </p>
                  </div>
                  <div className="grid justify-items-end gap-1 text-sm">
                    <StatusPill status={game.status} />
                    <p>
                      예약 <strong className="text-lg">{game.waitingCount}</strong>명
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<Moon aria-hidden />}
              title="오늘 열린 게임이 없어요"
              description="게임이 열리면 여기에 보여요."
            />
          )}
        </section>

        {store.reservationNotice ? (
          <section className="mt-6">
            <h2 className="mb-2 text-xl font-bold">예약 방법</h2>
            <p className="mb-3 whitespace-pre-line wrap-anywhere">{store.reservationNotice}</p>
            {reservationUrl ? (
              <a
                href={reservationUrl}
                target="_blank"
                rel="noopener"
                className={buttonVariants({ variant: "primary", wide: true })}
              >
                카카오톡으로 예약하기
                <span className="sr-only">(새 창)</span>
              </a>
            ) : null}
          </section>
        ) : null}
      </main>
      <PublicFooter />
    </>
  );
}
