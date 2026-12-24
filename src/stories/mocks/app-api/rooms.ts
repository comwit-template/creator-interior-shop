import type { RoomsAPI } from "@/services/app/api/rooms";
import { withGoods } from "@/lib/commerce";
import type { MockData } from "../data";
import { list, mockApi } from "../runtime";

const active = (db: MockData) => {
  const products = new Map(
    db.products
      .filter((product) => product.status === "active")
      .map((product) => [product.id, product]),
  );
  return db.rooms
    .filter((room) => room.status === "active")
    .toSorted((a, b) => a.position - b.position)
    .map((room) => withGoods(room, products));
};
export const rooms = {
  findAll: mockApi<RoomsAPI["findAll"]>((db, page) =>
    list(active(db), { search: "", status: "" }, page),
  ),
  find: mockApi<RoomsAPI["find"]>(
    (db, id) => active(db).find((room) => room.id === id) ?? null,
  ),
  findByProduct: mockApi<RoomsAPI["findByProduct"]>((db, productId) =>
    active(db).filter(({ goods }) => goods.some(({ id }) => id === productId)),
  ),
} satisfies RoomsAPI;
