import { useEffect, useRef } from "react";

/** 저장 중에 화면을 벗어났는지 본다. 벗어났으면 결과는 알림으로만 보인다. */
export function useMounted() {
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  return mounted;
}
