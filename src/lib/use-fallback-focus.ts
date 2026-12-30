"use client";

import { useEffect, useRef } from "react";

/** 닫힌 대화상자 안의 요소는 브라우저가 다음 프레임에야 초점을 거둔다. 그것도 잃은 것으로 본다. */
function isFocusLost() {
  const active = document.activeElement;
  return !active || active === document.body || active.closest("dialog:not([open])") !== null;
}

/**
 * 시트가 닫혔는데 돌아갈 곳이 없으면(연 버튼이 사라졌거나 알림에서 열었으면) 후보 가운데 처음으로 초점을 받는 곳으로 옮긴다.
 * Sheet를 그리는 컴포넌트에서 쓴다. 자식인 Sheet의 effect가 먼저 돌아 대화상자를 닫은 뒤에 확인한다.
 * candidates는 컴포넌트 밖에 둔 함수를 준다.
 */
export function useFallbackFocus(openId: string | undefined, candidates: (id: string) => string[]) {
  const lastId = useRef<string | undefined>(undefined);

  useEffect(() => {
    const closed = lastId.current;
    lastId.current = openId;
    if (openId || !closed) return;
    for (const id of candidates(closed)) {
      if (!isFocusLost()) return;
      // 숨은 탭에 있으면 초점을 받지 못해 다음 후보로 간다.
      document.getElementById(id)?.focus();
    }
  }, [openId, candidates]);
}
