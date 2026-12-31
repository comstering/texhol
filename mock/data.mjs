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
  { id: "1", name: "몬스터", scheduleType: "DAILY", dayOfWeek: null, startTime: "19:00", buyInAmount: 50000, rebuyAmount: 50000, rebuyLimit: 3, minPlayers: 6, description: "바인 5만 원, 리바이 3회까지", active: true },
  { id: "2", name: "데일리", scheduleType: "DAILY", dayOfWeek: null, startTime: "21:00", buyInAmount: 30000, rebuyAmount: 30000, rebuyLimit: null, minPlayers: null, description: null, active: true },
  { id: "3", name: "주말 딥스택 스페셜 토너먼트", scheduleType: "WEEKLY", dayOfWeek: 6, startTime: "14:00", buyInAmount: 100000, rebuyAmount: 100000, rebuyLimit: 0, minPlayers: 8, description: null, active: true },
  { id: "4", name: "월말 프리롤", scheduleType: "MONTHLY", dayOfWeek: null, startTime: "20:00", buyInAmount: 0, rebuyAmount: 0, rebuyLimit: 1, minPlayers: null, description: null, active: false },
];

const NICKNAMES = [
  "민트초코", "상어곰", "리버러버", "올인요정", "콜러", "밤토리", "감자", "버블", "포켓에이스",
  "가나다라마바사아자차카타파하긴닉네임", "청포도", "너구리",
];
const METHODS = ["CARD", "CASH", "POINTS"];

/** 참가자 count명. 앞 alive명만 참가 중이고, 세 번째마다 리바이가 있다. 최신 등록이 앞. */
function entries(sessionId, count, alive, amount) {
  return Array.from({ length: count }, (_, index) => {
    const id = `${sessionId}-e${index + 1}`;
    const createdAt = `2026-01-01T${String(10 + index).padStart(2, "0")}:00:00`;
    const buyIn = (order, type, method) => ({ id: `${id}-b${order}`, type, paymentMethod: method, amount, createdAt });
    const rebuys = index % 3 === 0 ? (index === 0 ? 2 : 1) : 0;
    return {
      id,
      nickname: NICKNAMES[index % NICKNAMES.length],
      status: index < alive ? "ALIVE" : "SIT_OUT",
      fromReservation: false,
      buyIns: [
        buyIn(0, "INITIAL", METHODS[index % 3]),
        ...Array.from({ length: rebuys }, (_, n) => buyIn(n + 1, "RE_BUY", METHODS[(index + n + 1) % 3])),
      ],
      createdAt,
    };
  }).reverse();
}

const waiting = (sessionId, list) =>
  list.map(([nickname, arrivalTime], index) => ({
    id: `${sessionId}-r${index + 1}`,
    number: index + 1,
    nickname,
    arrivalTime,
  }));

export const todaySessions = () => [
  {
    id: "101",
    gameId: "1",
    round: 2,
    startTime: "21:00",
    status: "RECRUITING",
    reservations: waiting("101", [["하늘고래", "20:30"], ["블러프장인", null], ["세븐듀스", "21:15"], ["월요병", null]]),
    entries: entries("101", 3, 3, 50000),
  },
  {
    id: "102",
    gameId: "3",
    round: 1,
    startTime: "22:30",
    status: "EARLY_CLOSE",
    reservations: waiting("102", [["야근요정", "23:00"], ["치즈볼", null]]),
    entries: entries("102", 12, 9, 100000),
  },
  { id: "100", gameId: "1", round: 1, startTime: "19:00", status: "CLOSED", reservations: [], entries: entries("100", 8, 0, 50000) },
];

/** 전날 영업일의 끝난 게임 둘 */
export const pastSessions = () => [
  { id: "90", gameId: "1", round: 1, startTime: "19:00", status: "CLOSED", reservations: [], entries: entries("90", 6, 0, 50000) },
  { id: "91", gameId: "2", round: 1, startTime: "21:00", status: "CLOSED", reservations: [], entries: entries("91", 9, 0, 30000) },
];
