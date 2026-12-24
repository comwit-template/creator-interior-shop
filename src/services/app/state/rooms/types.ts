import type { Query } from "@comwit/state";
import type { PageRequest, Pageable } from "@/server/repository/types";
import type { RoomView } from "@/lib/commerce";
export type { RoomGood, RoomView } from "@/lib/commerce";
export type RoomsState = {
  list: Query<Pageable<RoomView>, PageRequest>;
  detail: Query<RoomView | null, string, RoomView>;
  byProduct: Query<RoomView[], string>;
  /** 사진이나 물건 줄에서 가리키는 상품. 이름표가 열린다. */
  pointed: string | null;
};
export type RoomsActions = {
  point(productId: string | null): void;
};
