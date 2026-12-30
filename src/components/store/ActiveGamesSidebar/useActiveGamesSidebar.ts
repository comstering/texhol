import { GameType } from "@/types";

const WEEKDAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

export const useActiveGamesSidebar = () => {
  const getScheduleText = (gameType: GameType | undefined) => {
    if (!gameType) return null;

    switch (gameType.scheduleType) {
      case "WEEKLY":
        return WEEKDAY_NAMES[gameType.dayOfWeek ?? 0];
      default:
        return null;
    }
  };

  return {
    getScheduleText,
  };
};
