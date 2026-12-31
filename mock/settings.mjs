/** 게임 설정(S-05)과 계정(S-06) mock. 점장 전용 확인과 중복 거부만 서버처럼 한다. */
import { randomUUID } from "node:crypto";

export function settingsResolvers({ accounts, gameTypes, gameOf, signedIn, fail }) {
  const owner = (context) => {
    const account = signedIn(context);
    return account.role === "OWNER" ? account : fail("FORBIDDEN");
  };
  /** 서버처럼 앞뒤 공백을 빼고, 같은 이름은 거절한다. */
  const gameValues = (input, self) => {
    const name = input.name.trim();
    if (!name || name.length > 30) fail("INVALID_INPUT");
    if (gameTypes.some((type) => type !== self && type.name === name)) fail("DUPLICATE_GAME_NAME");
    return {
      ...input,
      name,
      dayOfWeek: input.dayOfWeek ?? null,
      rebuyLimit: input.rebuyLimit ?? null,
      minPlayers: input.minPlayers ?? null,
      description: input.description?.trim() || null,
    };
  };

  return {
    games: ({ includeInactive }, context) => {
      signedIn(context);
      return gameTypes.filter((type) => includeInactive || type.active).map(gameOf);
    },
    createGame: ({ input }, context) => {
      owner(context);
      const type = { id: randomUUID(), ...gameValues(input) };
      gameTypes.push(type);
      return gameOf(type);
    },
    updateGame: ({ id, input }, context) => {
      owner(context);
      const type = gameTypes.find((item) => item.id === id) ?? fail("NOT_FOUND");
      Object.assign(type, gameValues(input, type));
      return gameOf(type);
    },
    accounts: (_, context) => owner(context) && accounts,
    createStaffAccount: ({ input }, context) => {
      const { store } = owner(context);
      const loginId = input.loginId.trim().toLowerCase();
      const name = input.name.trim();
      if (!/^[a-z0-9._-]{3,50}$/.test(loginId) || !name || input.password.length < 8) fail("INVALID_INPUT");
      if (accounts.some((item) => item.loginId === loginId)) fail("DUPLICATE_LOGIN_ID");
      const account = { id: randomUUID(), loginId, name, role: "STAFF", active: true, store, password: input.password };
      accounts.push(account);
      return account;
    },
    setAccountActive: ({ input }, context) => {
      owner(context);
      const account = accounts.find((item) => item.id === input.accountId) ?? fail("NOT_FOUND");
      if (account.role === "OWNER") fail("FORBIDDEN");
      account.active = input.active;
      return account;
    },
  };
}
