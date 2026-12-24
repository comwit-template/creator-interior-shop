"use server";
import { createAction } from "@/lib/utils";
import type { ListFilter, SavedRoom } from "../types";
import type { PageRequest, Pageable } from "@/server/repository/types";
import { listFilterSchema, pageSchema } from "@/lib/commerce";
import { commerceAction, presentRoomDraft } from "@/server/commerce";
import { roomRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _findAll(
  filter: ListFilter,
  pageable: PageRequest,
): Promise<Pageable<SavedRoom>> {
  return commerceAction(async () => {
    await requireAdmin();
    const result = await roomRepository.findAll(
      listFilterSchema.parse(filter),
      pageSchema.parse(pageable),
    );
    return { ...result, items: result.items.map(presentRoomDraft) };
  });
}
export const findAll = createAction(_findAll);
