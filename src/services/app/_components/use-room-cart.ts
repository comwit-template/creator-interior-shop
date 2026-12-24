"use client";
import { roomCart, type RoomGood } from "@/lib/commerce";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";
import { useHydrated } from "./use-hydrated";

/** 이 방의 물건과 장바구니를 맞춰 본다. 사진에서 누른 것이 곧 장바구니라 합계도 장바구니에서 센다. */
export function useRoomCart(goods: RoomGood[]) {
  const me = useUser((s) => s.me.data);
  const { cart, busy, error, actions } = useCart((s) => ({
    cart: me ? s.cart.load(me.id).data : null,
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const hydrated = useHydrated();
  const room = roomCart(goods, hydrated ? (cart?.items ?? []) : []);
  return {
    ...room,
    me,
    busy,
    error,
    take: (skuId: string) => actions.add(skuId, 1),
    takeAll: () => actions.addAll(room.left.map(({ sku }) => sku.id)),
    async drop(productId: string) {
      for (const line of room.lines)
        if (line.productId === productId)
          await actions.setQuantity(line.skuId, 0);
    },
    setQuantity: actions.setQuantity,
  };
}
export type RoomCart = ReturnType<typeof useRoomCart>;
