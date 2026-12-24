import type { RoomView } from "@/lib/commerce";
import type { PageRequest, Pageable } from "@/server/repository/types";
export type { RoomGood, RoomView } from "@/lib/commerce";
export interface RoomsAPI {
  findAll(pageable: PageRequest): Promise<Pageable<RoomView>>;
  /** 없는·비공개·잘못된 id 는 null. */
  find(id: string): Promise<RoomView | null>;
  /** 이 상품을 쓰는 방. */
  findByProduct(productId: string): Promise<RoomView[]>;
}
