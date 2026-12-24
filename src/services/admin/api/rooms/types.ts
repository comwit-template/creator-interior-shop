import type { ListFilter, RoomInput, RoomView } from "@/lib/commerce";
import type { PageRequest, Pageable } from "@/server/repository/types";
export type { ListFilter, RoomInput } from "@/lib/commerce";
/** 목록과 수정 화면이 함께 쓰는 저장된 방. */
export type SavedRoom = Omit<RoomView, "goods">;
export interface AdminRoomsAPI {
  findAll(
    filter: ListFilter,
    pageable: PageRequest,
  ): Promise<Pageable<SavedRoom>>;
  save(request: RoomInput): Promise<string>;
  remove(id: string): Promise<void>;
}
