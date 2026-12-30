/** 모두 지어낸 예시 값이다. 실제 매장·주소가 아니다. */
const game = (id, name, round, startTime, status, waitingCount, minPlayers) => ({
  id,
  name,
  round,
  startTime,
  status,
  waitingCount,
  minPlayers,
});

const store = (id, name, location, extra = {}) => ({
  id,
  name,
  location,
  address: null,
  imageUrl: null,
  reservationNotice: null,
  reservationUrl: null,
  todayGames: [],
  ...extra,
  get openGameCount() {
    return this.todayGames.filter((item) => item.status !== "CLOSED").length;
  },
});

export const stores = (origin) => [
  store("1", "예시 샤로수점", "서울 관악", {
    address: "서울특별시 관악구 예시로 12, 2층",
    imageUrl: `${origin}/images/store.svg`,
    reservationNotice: "카카오톡 오픈채팅에서 '예약'이라고 남겨 주세요.\n도착 시간을 함께 적어 주세요.",
    reservationUrl: "https://example.com/reserve",
    todayGames: [
      game("11", "몬스터", 2, "21:00", "RECRUITING", 4, 6),
      game("12", "싯앤고", 1, "00:30", "EARLY_CLOSE", 2, null),
      game("13", "몬스터", 1, "19:00", "CLOSED", 0, 6),
    ],
  }),
  store("2", "예시 연남점", "서울 마포", {
    address: "서울특별시 마포구 예시길 3",
    todayGames: [game("21", "데일리", 1, "20:00", "RECRUITING", 7, 8)],
  }),
  store("3", "예시 서면점", "부산 진구", {
    // 깨진 주소: 대체 상자를 확인한다.
    imageUrl: `${origin}/images/missing.svg`,
    reservationNotice: "매장에 전화로 예약해 주세요.",
  }),
  store("4", "이름이 아주 긴 예시 지점 노원 2호점 별관", "서울 노원"),
];
