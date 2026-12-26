"use client";
import Link from "next/link";
import { Button } from "@/lib/components/ui/button";
import { formatMoney } from "@/lib/commerce";
import { storefrontText as text } from "@/lib/ui-text";
import type { RoomCart } from "./use-room-cart";

/** 이 방에서 담은 것의 합계. 하나도 담지 않았으면 방 전체 값을 보여 준다. */
export function RoomSum({ title, cart }: { title: string; cart: RoomCart }) {
  const { count, total, left, leftTotal } = cart;
  if (!count && !left.length) return null;
  return (
    <div className="el-sum-bar">
      <p role="status">
        <span>
          {count
            ? `${title}에서 담은 ${count}개`
            : `${title} ${left.length}종 각 1개`}
        </span>
        <b>{formatMoney(count ? total : leftTotal)}</b>
        {cart.error && <em>{cart.error}</em>}
      </p>
      {!cart.me ? (
        <Link href="/login" className="el-button">
          {text.loginToTake}
        </Link>
      ) : (
        <>
          {count > 0 && (
            <Link href="/cart" className="el-button">
              {text.openCart}
            </Link>
          )}
          {left.length > 0 && (
            <Button
              variant="plain"
              size="none"
              className="el-button"
              data-quiet={count > 0 || undefined}
              disabled={cart.busy}
              onClick={() => void cart.takeAll()}
            >
              {count ? `남은 ${left.length}종 담기` : text.takeAll}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
