import { cache } from "react";
import type { StoreDetail, StoreSummary } from "@/lib/public/stores";
import { publicQuery } from "./server";

export async function getPublicStores(): Promise<StoreSummary[]> {
  const data = await publicQuery<{ publicStores: StoreSummary[] }>(`
    query PublicStores {
      publicStores { id name location imageUrl openGameCount }
    }
  `);
  return data.publicStores;
}

/** 메타데이터와 본문이 한 요청에서 같이 쓴다. */
export const getPublicStore = cache(async (id: string): Promise<StoreDetail | null> => {
  const data = await publicQuery<{ publicStore: StoreDetail | null }>(
    `
      query PublicStore($id: ID!) {
        publicStore(id: $id) {
          id name location address imageUrl reservationNotice reservationUrl
          todayGames { id name round startTime status waitingCount minPlayers }
        }
      }
    `,
    { id },
  );
  return data.publicStore;
});
