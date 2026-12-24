"use server";
import { createAction } from "@/lib/utils";
import type { RoomView } from "../types";
import { entityId } from "@/lib/commerce";
import { commerceAction, presentRooms } from "@/server/commerce";
import { CommerceError, roomRepository } from "@/server/repository";
async function _find(id: string): Promise<RoomView | null> {
  if (!entityId.safeParse(id).success) return null;
  return commerceAction(async () => {
    try {
      const [room] = await presentRooms([
        await roomRepository.findById(id, true),
      ]);
      return room;
    } catch (error) {
      if (error instanceof CommerceError && error.code === "NOT_FOUND")
        return null;
      throw error;
    }
  });
}
export const find = createAction(_find);
