import { model, query, type QuerySeedContext } from "@comwit/state";
import { emptyPage, type RoomView } from "@/lib/commerce";
import type { PageRequest, Pageable } from "@/server/repository/types";
import { rooms as api } from "../source";
import type { RoomsState } from "./types";
/** 홈과 방 목록이 함께 쓰는 첫 쪽. 인자가 같아 한 번만 받는다. */
export const ROOMS_FIRST: PageRequest = { page: 1, limit: 12 };
export const rooms = model<RoomsState>({
  list: query<Pageable<RoomView>, PageRequest>({
    initialData: emptyPage<RoomView>(),
    queryFn: (pageable) => api.findAll(pageable),
  }),
  // 목록 항목이 곧 상세다. 목록에서 넘어오면 기다리지 않고 그리고, 커밋 뒤 최신 재고로 다시 받는다.
  detail: query<RoomView | null, string, RoomView>({
    initialData: null,
    queryFn: (id) => api.find(id),
    seed: (id, { state }: QuerySeedContext<RoomsState>) =>
      state.list.data.items.find((room) => room.id === id),
  }),
  byProduct: query<RoomView[], string>({
    initialData: [],
    queryFn: (productId) => api.findByProduct(productId),
  }),
  pointed: null,
});
