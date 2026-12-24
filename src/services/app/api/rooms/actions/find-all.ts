"use server";
import { createAction } from "@/lib/utils";
import type { RoomView } from "../types";
import type { PageRequest, Pageable } from "@/server/repository/types";
import { pageSchema } from "@/lib/commerce";
import { commerceAction, presentRooms } from "@/server/commerce";
import { roomRepository } from "@/server/repository";
async function _findAll(pageable: PageRequest): Promise<Pageable<RoomView>> {
  return commerceAction(async () => {
    const result = await roomRepository.findAll(
      { search: "", status: "" },
      pageSchema.parse(pageable),
      true,
    );
    return { ...result, items: await presentRooms(result.items) };
  });
}
export const findAll = createAction(_findAll);
