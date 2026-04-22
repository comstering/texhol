import { Game, GameStats, PaymentStats, PaymentMethod } from "@/types";

export function calculateGameStats(game: Game): GameStats {
  const entries = game.activePlayers.reduce((total, player) => {
    return total + 1 + player.reBuys.length;
  }, 0);

  const alive = game.activePlayers.filter((p) => !p.isOut).length;
  const waiting = game.reservations.length;

  return { entries, alive, waiting };
}

export function calculatePaymentStats(game: Game): PaymentStats {
  let cash = 0;
  let card = 0;
  let points = 0;

  game.activePlayers.forEach((player) => {
    // Count initial registration
    if (player.registrationPayment.method === PaymentMethod.CASH) cash++;
    if (player.registrationPayment.method === PaymentMethod.CARD) card++;
    if (player.registrationPayment.method === PaymentMethod.POINTS) points++;

    // Count re-buys
    player.reBuys.forEach((reBuy) => {
      if (reBuy.method === PaymentMethod.CASH) cash++;
      if (reBuy.method === PaymentMethod.CARD) card++;
      if (reBuy.method === PaymentMethod.POINTS) points++;
    });
  });

  return { cash, card, points, total: cash + card + points };
}

export function getPaymentIcon(method: PaymentMethod): string {
  switch (method) {
    case PaymentMethod.CASH:
      return "💵";
    case PaymentMethod.CARD:
      return "💳";
    case PaymentMethod.POINTS:
      return "🎯";
  }
}

export function getPaymentLabel(method: PaymentMethod): string {
  switch (method) {
    case PaymentMethod.CASH:
      return "현금";
    case PaymentMethod.CARD:
      return "카드";
    case PaymentMethod.POINTS:
      return "매장 포인트";
  }
}
