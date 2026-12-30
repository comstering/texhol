import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { clientRequest } from "@/lib/api/client";

/**
 * 서버에 닿을 때만 화면을 다시 읽는다. 끊긴 채로 router.refresh()를 하면
 * 오류 화면으로 바뀌어 열어 둔 시트와 입력이 사라진다(DESIGN-SPEC "저장 규칙").
 */
export function useSafeRefresh() {
  const router = useRouter();
  return useCallback(async () => {
    try {
      await clientRequest("query Reachable { businessDay { date } }");
    } catch {
      return;
    }
    router.refresh();
  }, [router]);
}
