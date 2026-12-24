"use server";
import { createAction } from "@/lib/utils";
import type { RoomInput } from "../types";
import { roomSchema } from "@/lib/commerce";
import { commerceAction } from "@/server/commerce";
import { roomRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _save(request: RoomInput): Promise<string> {
  return commerceAction(async () => {
    const actor = await requireAdmin();
    return roomRepository.save(roomSchema.parse(request), actor.id);
  });
}
export const save = createAction(_save);
