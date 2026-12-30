"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { clientRequest } from "@/lib/api/client";

export function LogoutButton() {
  const toast = useToast();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      await clientRequest("mutation Logout { logout }");
      // 새로 읽어 클라이언트에 남은 스태프 화면을 버린다.
      window.location.assign("/login");
    } catch {
      toast.show({ text: "저장하지 못했어요. 연결을 확인하고 다시 눌러 주세요.", tone: "alert" });
      setPending(false);
    }
  }

  return (
    <Button pending={pending} onClick={logout}>
      로그아웃
    </Button>
  );
}
