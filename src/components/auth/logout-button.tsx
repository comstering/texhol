"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { clientRequest } from "@/lib/api/client";
import { SAVE_FAILED } from "@/lib/messages";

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
      toast.show({ text: SAVE_FAILED, tone: "alert" });
      setPending(false);
    }
  }

  return (
    <Button pending={pending} onClick={logout}>
      로그아웃
    </Button>
  );
}
