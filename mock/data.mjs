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
    // 긴 게임 이름: 말줄임에도 부가 보이는지 확인한다.
    todayGames: [
      game("21", "주말 딥스택 스페셜 토너먼트", 1, "18:00", "EARLY_CLOSE", 12, 8),
      game("22", "주말 딥스택 스페셜 토너먼트", 2, "22:00", "RECRUITING", 3, 8),
    ],
  }),
  store("3", "예시 서면점", "부산 진구", {
    // 깨진 주소: 대체 상자를 확인한다.
    imageUrl: `${origin}/images/missing.svg`,
    reservationNotice: "매장에 전화로 예약해 주세요.",
  }),
  // 안내문 없이 링크만 있는 지점
  store("4", "이름이 아주 긴 예시 지점 노원 2호점 별관", "서울 노원", {
    reservationUrl: "https://example.com/reserve",
  }),
];

/** 개발용 로그인. 지어낸 값이며 mock 서버에서만 통한다. */
export const mockPassword = "texhol-mock-1234";

export const accounts = [
  { id: "1", loginId: "owner", name: "예시 점장", role: "OWNER", active: true, store: { id: "1", name: "예시 샤로수점" } },
  { id: "2", loginId: "staff", name: "예시 스태프", role: "STAFF", active: true, store: { id: "1", name: "예시 샤로수점" } },
];

/** 스태프 화면의 예시 게임 종류. 메모리에서 바뀌며 공개 화면의 데이터와는 따로다. */
export const gameTypes = [
  { id: "1", name: "몬스터", startTime: "19:00", buyInAmount: 50000, active: true },
  { id: "2", name: "데일리", startTime: "21:00", buyInAmount: 30000, active: true },
  { id: "3", name: "주말 딥스택 스페셜 토너먼트", startTime: "14:00", buyInAmount: 100000, active: true },
];

const session = (id, gameId, round, startTime, status, waitingCount, entryCount, activeCount) => ({
  id,
  gameId,
  round,
  startTime,
  status,
  waitingCount,
  entryCount,
  activeCount,
});

export const todaySessions = () => [
  session("101", "1", 2, "21:00", "RECRUITING", 4, 3, 3),
  session("102", "3", 1, "22:30", "EARLY_CLOSE", 2, 12, 9),
  session("100", "1", 1, "19:00", "CLOSED", 0, 8, 0),
];
