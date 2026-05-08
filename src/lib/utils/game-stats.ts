import { Game, GameStats, PaymentStats, PaymentMethod, GameEntryStatus, ReservationStatus } from "@/types";

export function calculateGameStats(game: Game): GameStats {
  const entries = game.activePlayers.reduce((total, player) => {
    return total + 1 + player.reBuyCount;
  }, 0);

  const alive = game.activePlayers.filter((p) => p.status === GameEntryStatus.ALIVE).length;
  const waiting = game.reservations.filter((r) => r.status === ReservationStatus.WAITING).length;

  return { entries, alive, waiting };
}

export function calculatePaymentStats(game: Game): PaymentStats {
  let cash = 0;
  let card = 0;
  let points = 0;

  game.activePlayers.forEach((player) => {
    // Count initial registration
    if (player.registrationMethod === "CASH") cash++;
    if (player.registrationMethod === "CARD") card++;
    if (player.registrationMethod === "POINTS") points++;

    // Count re-buys
    player.reBuyHistory?.forEach((reBuy) => {
      if (reBuy.method === "CASH") cash++;
      if (reBuy.method === "CARD") card++;
      if (reBuy.method === "POINTS") points++;
    });
  });

  return { cash, card, points, total: cash + card + points };
}

export function getPaymentIcon(method: PaymentMethod): string {
  switch (method) {
    case "CASH":
      return "💵";
    case "CARD":
      return "💳";
    case "POINTS":
      return "🎯";
  }
}

export function getPaymentLabel(method: PaymentMethod): string {
  switch (method) {
    case "CASH":
      return "현금";
    case "CARD":
      return "카드";
    case "POINTS":
      return "매장 포인트";
  }
}
