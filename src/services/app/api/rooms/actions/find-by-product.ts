"use server";
import { createAction } from "@/lib/utils";
import type { RoomView } from "../types";
import { entityId } from "@/lib/commerce";
import { commerceAction, presentRooms } from "@/server/commerce";
import { roomRepository } from "@/server/repository";
async function _findByProduct(productId: string): Promise<RoomView[]> {
  if (!entityId.safeParse(productId).success) return [];
  return commerceAction(async () =>
    presentRooms(await roomRepository.findByProduct(productId)),
  );
}
export const findByProduct = createAction(_findByProduct);
