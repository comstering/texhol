"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageSquare } from "@phosphor-icons/react/ssr";
import { httpUrl } from "@/lib/public/stores";

/** 사진이 없거나 깨지면 대체 상자를 보인다(AC-101). */
export function StorePhoto({
  storeName,
  url,
  width,
  height,
  priority = false,
  className,
}: {
  storeName: string;
  url: string | null;
  width: number;
  height: number;
  /** 첫 화면에 보이는 사진 */
  priority?: boolean;
  className: string;
}) {
  const src = httpUrl(url);
  const [failed, setFailed] = useState(false);
  const alt = `${storeName} 매장 사진`;

  if (!src || failed) {
    return (
      <div role="img" aria-label={alt} className={`grid place-content-center bg-surface-2 text-ink-2 ${className}`}>
        <ImageSquare aria-hidden className="size-7" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      onError={() => setFailed(true)}
      className={`bg-surface-2 object-cover ${className}`}
    />
  );
}
