"use client";
import Link from "next/link";

import { Button } from "@/lib/components/ui/button";
import { formatMoney, type RoomGood } from "@/lib/commerce";
import { storefrontText as text } from "@/lib/ui-text";
import { QuantityStepper } from "@/services/app/_components/quantity-stepper";
import type { RoomCart } from "@/services/app/_components/use-room-cart";

/** 물건 한 줄. 옵션을 고르고, 담은 뒤에는 수량을 바꾼다. */
export function GoodRow({ good, cart }: { good: RoomGood; cart: RoomCart }) {
  const sku = cart.option(good) ?? good.skus[0];
  const image = sku?.photo ?? good.image;
  const line = cart.lines.find(({ skuId }) => skuId === sku?.id);
  return (
    <li
      className="el-good"
      data-taken={line ? "" : undefined}
      data-selected={cart.selected === good.id || undefined}
    >
      {image && (
        <Link href={`/products/${good.id}`} aria-label={good.name}>
          <img
            src={image.thumb ?? image.url}
            width={image.width}
            height={image.height}
            alt=""
          />
        </Link>
      )}
      <div>
        <Link href={`/products/${good.id}`}>{good.name}</Link>
        {good.size && <span>{good.size}</span>}
        {good.sponsor && <small>{good.sponsor}</small>}
        {good.skus.length > 1 && (
          <div
            className="el-picks"
            role="group"
            aria-label={`${good.name} 옵션`}
          >
            {good.skus.map((item) => (
              <Button
                key={item.id}
                variant="plain"
                size="none"
                aria-pressed={item.id === sku?.id}
                disabled={!item.buyable}
                onClick={() => cart.choose(good.id, item.id)}
              >
                {item.optionLabel}
                {!item.buyable && " · 품절"}
              </Button>
            ))}
          </div>
        )}
      </div>
      <div>
        <b>{sku ? formatMoney(sku.price) : good.priceLabel}</b>
        {line ? (
          <div className="el-taken">
            <Button
              variant="plain"
              size="none"
              aria-label={`${good.name} ${text.drop}`}
              disabled={cart.busy}
              onClick={() => void cart.setQuantity(line.skuId, 0)}
            >
              {text.drop}
            </Button>
            <QuantityStepper
              label={good.name}
              value={line.quantity}
              max={Math.min(99, sku.available ?? 99)}
              disabled={cart.busy}
              onChange={(quantity) =>
                void cart.setQuantity(line.skuId, quantity)
              }
            />
          </div>
        ) : !sku?.buyable ? (
          <span className="el-take">{text.soldOut}</span>
        ) : !cart.me ? (
          <Link href="/login" className="el-take">
            {text.loginToTake}
          </Link>
        ) : (
          <Button
            variant="plain"
            size="none"
            className="el-take"
            aria-label={`${good.name} ${text.take}`}
            disabled={cart.busy}
            onClick={() => void cart.take(sku.id)}
          >
            장바구니 담기
          </Button>
        )}
      </div>
    </li>
  );
}
