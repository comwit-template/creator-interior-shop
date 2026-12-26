"use client";
import { useState } from "react";
import { roomCart, type RoomGood } from "@/lib/commerce";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";
import { useHydrated } from "./use-hydrated";

/** 이 방의 물건과 장바구니를 맞춰 본다. 상품 선택과 장바구니 담기는 별개다. */
export function useRoomCart(goods: RoomGood[]) {
  const me = useUser((s) => s.me.data);
  const { cart, busy, error, actions } = useCart((s) => ({
    cart: me ? s.cart.load(me.id).data : null,
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const hydrated = useHydrated();
  const [selected, select] = useState<string | null>(null);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const room = roomCart(goods, hydrated ? (cart?.items ?? []) : [], choices);
  return {
    ...room,
    selected,
    select,
    choose: (id: string, sku: string) =>
      setChoices((prev) => ({ ...prev, [id]: sku })),
    option(good: RoomGood) {
      const id =
        choices[good.id] ??
        room.lines.find((line) => line.productId === good.id)?.skuId;
      return (
        good.skus.find((item) => item.id === id && item.buyable) ??
        good.skus.find((item) => item.buyable)
      );
    },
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
