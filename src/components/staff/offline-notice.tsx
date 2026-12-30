import { WifiSlash } from "@phosphor-icons/react/ssr";
import { Notice } from "@/components/ui/feedback";

const time = new Intl.DateTimeFormat("ko-KR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** 다시 읽지 못해 예전 값을 보이고 있을 때(AC-157) */
export function OfflineNotice({ since, className = "" }: { since: Date | null; className?: string }) {
  return (
    // 알림 영역은 미리 렌더해 두고 내용만 바꾼다.
    <div role="status" className={`empty:sr-only ${className}`}>
      {since ? (
        <Notice tone="warn" icon={<WifiSlash weight="bold" aria-hidden />}>
          연결이 끊겼어요. {time.format(since)} 기록까지만 보여요. 연결되면 자동으로 다시 불러와요.
        </Notice>
      ) : null}
    </div>
  );
}
