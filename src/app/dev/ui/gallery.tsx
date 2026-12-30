"use client";

import { useState } from "react";
import {
  ArrowClockwise,
  DotsThree,
  MagnifyingGlass,
  Plus,
  UserPlus,
  UsersThree,
  WifiSlash,
} from "@phosphor-icons/react/ssr";
import { Button, IconButton } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, ErrorState, Notice, Skeleton } from "@/components/ui/feedback";
import { Field, TextArea, TextInput } from "@/components/ui/field";
import { GameSwitcher } from "@/components/ui/game-switcher";
import { MoneyInput } from "@/components/ui/money-input";
import { BuyInChip, PayButton, PayButtonRow } from "@/components/ui/payment";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { Sheet } from "@/components/ui/sheet";
import { StaffNav } from "@/components/ui/staff-nav";
import { Stats } from "@/components/ui/stats";
import { StatusPill } from "@/components/ui/status-pill";
import { useToast } from "@/components/ui/toast";
import { TopBar } from "@/components/ui/top-bar";
import { PAYMENT_LABEL, PAYMENT_METHODS } from "@/lib/domain";
import { formatWon } from "@/lib/format";

export function Gallery() {
  const { show } = useToast();
  const [tab, setTab] = useState<"waiting" | "players" | "pay">("waiting");
  const [amount, setAmount] = useState<number | null>(50000);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [nestedOpen, setNestedOpen] = useState(false);

  const fakeSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSheetOpen(false);
      show({
        text: `예시 손님 리바이 현금 ${formatWon(amount ?? 0)}`,
        action: { label: "정정", onClick: () => show({ text: "정정을 눌렀어요" }) },
      });
    }, 1500);
  };

  return (
    <>
      <TopBar
        title="공통 컴포넌트"
        back={{ href: "/", label: "처음으로" }}
        action={
          <IconButton aria-label="검색">
            <MagnifyingGlass weight="bold" aria-hidden />
          </IconButton>
        }
      />
      <GameSwitcher
        currentId="1"
        hrefFor={() => "/dev/ui"}
        games={[
          { id: "1", name: "몬스터", session: 2, status: "RECRUITING" },
          { id: "2", name: "싯앤고", session: 1, status: "EARLY_CLOSE" },
          { id: "3", name: "몬스터", session: 1, status: "CLOSED" },
        ]}
      />
      <StaffNav role="OWNER" />

      <main className="mx-auto grid max-w-[1240px] gap-6 px-4 pt-4 pb-28 tab:pb-12">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status="RECRUITING" />
          <StatusPill status="EARLY_CLOSE" />
          <StatusPill status="CLOSED" />
        </div>

        <Stats
          items={[
            { label: "대기", value: 4 },
            { label: "인원", value: 10 },
            { label: "참가 중", value: 8 },
            { label: "총 엔트리", value: null },
          ]}
        />

        <SegmentedTabs
          label="게임 운영 보기"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "waiting", label: "대기 4" },
            { id: "players", label: "참가자 10" },
            { id: "pay", label: "결제" },
          ]}
        />

        <section className="grid gap-2">
          <h2 className="text-xl font-bold">버튼</h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary">
              <UserPlus weight="bold" aria-hidden />
              손님 추가
            </Button>
            <Button variant="tonal">
              <Plus weight="bold" aria-hidden />
              리바이
            </Button>
            <Button>참가 등록</Button>
            <Button variant="danger">영업 마감</Button>
            <Button variant="dangerOutline">게임 종료</Button>
            <Button variant="primary" pending>
              저장
            </Button>
            <Button disabled>비활성</Button>
            <IconButton aria-label="정정 메뉴">
              <DotsThree weight="bold" aria-hidden />
            </IconButton>
          </div>
        </section>

        <section className="grid max-w-md gap-2">
          <h2 className="text-xl font-bold">결제</h2>
          <Field label="리바이 금액" error={amount === null ? "금액을 적어 주세요." : undefined}>
            <MoneyInput value={amount} onChange={setAmount} />
          </Field>
          <PayButtonRow>
            {PAYMENT_METHODS.map((method) => (
              <PayButton key={method} method={method} />
            ))}
          </PayButtonRow>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-ink-2">
            {PAYMENT_METHODS.map((method) => (
              <span key={method} className="flex items-center gap-1.5">
                <BuyInChip method={method} kind="INITIAL" label={`바인 ${PAYMENT_LABEL[method]}`} />
                <BuyInChip method={method} kind="RE_BUY" label={`리바이 ${PAYMENT_LABEL[method]}`} />
                {PAYMENT_LABEL[method]}
              </span>
            ))}
            <span>채움은 바인, 테두리는 리바이</span>
          </div>
        </section>

        <section className="grid max-w-md gap-3">
          <h2 className="text-xl font-bold">입력</h2>
          <Field label="아이디" hint="점장이 만든 아이디예요.">
            <TextInput autoComplete="off" />
          </Field>
          <Field label="닉네임" error="닉네임을 적어 주세요.">
            <TextArea rows={2} />
          </Field>
        </section>

        <section className="grid gap-2">
          <h2 className="text-xl font-bold">겹침 화면과 알림</h2>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setSheetOpen(true)}>시트 열기</Button>
            <Button variant="dangerOutline" onClick={() => setConfirmOpen(true)}>
              확인 대화상자 열기
            </Button>
            <Button onClick={() => show({ text: "저장했어요" })}>알림 보기</Button>
            <Button
              onClick={() => show({ text: "저장하지 못했어요. 연결을 확인하고 다시 눌러 주세요.", tone: "alert" })}
            >
              실패 알림 보기
            </Button>
          </div>
        </section>

        <section className="grid gap-2 tab:grid-cols-2">
          <h2 className="text-xl font-bold tab:col-span-2">상태</h2>
          <Notice tone="warn" icon={<WifiSlash weight="bold" aria-hidden />}>
            연결이 끊겼어요. 21:30 기록까지만 보여요.
          </Notice>
          <Notice icon={<UsersThree weight="bold" aria-hidden />}>
            19세 미만은 출입·고용이 제한돼요.
          </Notice>
          <EmptyState icon={<UsersThree aria-hidden />} title="아직 참가자가 없어요" description="손님 추가로 시작하세요.">
            <Button variant="primary">손님 추가</Button>
          </EmptyState>
          <ErrorState
            action={
              <Button>
                <ArrowClockwise weight="bold" aria-hidden />
                다시 시도
              </Button>
            }
          />
          <Skeleton rows={2} />
        </section>
      </main>

      <Sheet open={sheetOpen} title="손님 추가" onClose={() => setSheetOpen(false)} busy={saving}>
        <div className="grid gap-3">
          <Field label="1인 바인">
            <MoneyInput value={amount} onChange={setAmount} disabled={saving} />
          </Field>
          <PayButtonRow>
            {PAYMENT_METHODS.map((method) => (
              <PayButton key={method} method={method} disabled={saving} onClick={fakeSave} />
            ))}
          </PayButtonRow>
          {saving ? <p className="text-sm font-semibold">저장 중…</p> : null}
          <Button onClick={() => show({ text: "시트 안 알림이에요" })}>시트 안에서 알림</Button>
          <Button variant="dangerOutline" disabled={saving} onClick={() => setNestedOpen(true)}>
            시트 위에 확인 열기
          </Button>
        </div>
        <ConfirmDialog
          open={nestedOpen}
          title="리바이 1 기록을 삭제할까요?"
          confirmLabel="삭제"
          onConfirm={() => setNestedOpen(false)}
          onClose={() => setNestedOpen(false)}
        >
          삭제한 기록은 되돌릴 수 없어요.
        </ConfirmDialog>
      </Sheet>

      <ConfirmDialog
        open={confirmOpen}
        title="몬스터 2부를 종료할까요?"
        confirmLabel="게임 종료"
        onConfirm={() => setConfirmOpen(false)}
        onClose={() => setConfirmOpen(false)}
      >
        대기 예약 4건이 취소돼요. 참가·결제 기록은 남아요.
      </ConfirmDialog>
    </>
  );
}
