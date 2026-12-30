"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { MagnifyingGlass, MapPin } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { filterStores, type StoreSummary } from "@/lib/public/stores";
import { RowIndicator } from "./row-indicator";
import { StorePhoto } from "./store-photo";

/** 지역·검색어는 주소(?region=&q=)에 남는다. */
export function StoreFinder({ stores }: { stores: StoreSummary[] }) {
  const params = useSearchParams();
  const regions = [...new Set(stores.map((store) => store.location))].sort((a, b) =>
    a.localeCompare(b, "ko"),
  );
  const [region, setRegion] = useState(() => params.get("region") ?? "");
  // 입력 중인 글자를 주소에서 되읽지 않는다(한글 조합이 끊긴다).
  const [query, setQuery] = useState(() => params.get("q") ?? "");

  const regionRef = useRef<HTMLSelectElement>(null);

  // 주소의 지역은 목록에 있는 값만 쓴다.
  const selected = regions.includes(region) ? region : "";
  const visible = filterStores(stores, selected, query);

  const update = (nextRegion: string, nextQuery: string) => {
    setRegion(nextRegion);
    setQuery(nextQuery);
    const next = new URLSearchParams();
    if (nextRegion) next.set("region", nextRegion);
    if (nextQuery) next.set("q", nextQuery);
    window.history.replaceState(null, "", next.size ? `/?${next}` : "/");
  };

  return (
    <>
      <div role="search" className="mb-4 grid max-w-[560px] grid-cols-[auto_minmax(0,1fr)] gap-2">
        <select
          ref={regionRef}
          aria-label="지역"
          value={selected}
          onChange={(event) => update(event.target.value, query)}
          className="min-h-12 max-w-40 rounded-control border border-control-line bg-surface px-3 text-base"
        >
          <option value="">모든 지역</option>
          {regions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <label className="flex min-h-12 items-center gap-2 rounded-control border border-control-line bg-surface px-3.5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-accent">
          <MagnifyingGlass weight="bold" aria-hidden className="flex-none" />
          <span className="sr-only">지점명 검색</span>
          <input
            type="search"
            autoComplete="off"
            placeholder="지점명 검색…"
            value={query}
            onChange={(event) => update(selected, event.target.value)}
            className="min-h-11 w-full min-w-0 bg-transparent text-base outline-none"
          />
        </label>
      </div>

      <p role="status" className="sr-only">
        지점 {visible.length}곳
      </p>

      {visible.length > 0 ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-2">
          {visible.map((store, index) => (
            <li key={store.id} className="min-w-0">
              <Link
                href={`/stores/${encodeURIComponent(store.id)}`}
                className="grid min-h-28 grid-cols-[96px_minmax(0,1fr)_20px] items-center gap-3 rounded-surface bg-surface p-2.5 hover:outline-2 hover:outline-control-line focus-visible:outline-3 focus-visible:outline-accent"
              >
                <StorePhoto
                  storeName={store.name}
                  url={store.imageUrl}
                  width={96}
                  height={96}
                  priority={index < 4}
                  className="size-24 rounded-control"
                />
                <div className="grid min-w-0 gap-0.5">
                  <h2 className="truncate text-lg font-bold">{store.name}</h2>
                  <span className="truncate text-ink-2">{store.location}</span>
                  <span className={`mt-1 text-sm font-semibold ${store.openGameCount ? "" : "text-ink-2"}`}>
                    {store.openGameCount ? `오늘 게임 ${store.openGameCount}개` : "오늘 열린 게임 없음"}
                  </span>
                </div>
                <RowIndicator />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<MapPin aria-hidden />}
          title="조건에 맞는 지점이 없어요"
          description="지역이나 검색어를 바꿔 보세요."
        >
          <Button
            onClick={() => {
              update("", "");
              // 누른 버튼이 사라지므로 첫 조건으로 초점을 옮긴다(휴대폰 키보드가 뜨지 않는 칸).
              regionRef.current?.focus();
            }}
          >
            조건 초기화
          </Button>
        </EmptyState>
      )}
    </>
  );
}
