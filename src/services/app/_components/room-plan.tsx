"use client";
import Link from "next/link";
import type { CSSProperties } from "react";
import { CheckIcon } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import {
  formatMoney,
  type RoomGood,
  type RoomView,
  type Spot,
} from "@/lib/commerce";
import { storefrontText as text } from "@/lib/ui-text";
import type { RoomCart } from "./use-room-cart";

/** 휴대폰 사진이 따로 없으면 자리도 넓은 사진의 것을 쓴다. */
const spotStyle = (spot: Spot, tall: boolean) =>
  ({
    "--x": spot.x,
    "--y": spot.y,
    "--phone-x": tall ? spot.phoneX : spot.x,
    "--phone-y": tall ? spot.phoneY : spot.y,
  }) as CSSProperties;

/** 사진의 표시점은 옵션을 열고, 담기는 상품 줄에서만 한다. */
export function RoomPlan({
  room,
  cart,
  open,
  onOpen,
  first = false,
}: {
  room: RoomView;
  cart: RoomCart;
  /** 이름표가 열린 상품. */
  open: string | null;
  onOpen(productId: string | null): void;
  /** 화면을 열자마자 보이는 사진. */
  first?: boolean;
}) {
  const { cover, phoneCover, spots } = room;
  return (
    <div
      className="el-plan"
      data-tall={phoneCover ? "" : undefined}

      onPointerLeave={({ pointerType }) =>
        pointerType === "mouse" && onOpen(null)
      }
    >
      <picture
        onClick={() => {
          onOpen(null);
          cart.select(null);
        }}
      >
        {phoneCover && (
          <source
            media="(max-width: 768px)"
            srcSet={phoneCover.url}
            width={phoneCover.width}
            height={phoneCover.height}
          />
        )}
        <img
          src={cover.url}
          width={cover.width}
          height={cover.height}
          alt={`위에서 내려다본 ${room.title}`}
          fetchPriority={first ? "high" : "auto"}
          loading={first ? "eager" : "lazy"}
          draggable={false}
        />
      </picture>
      {room.spots.map((spot, i) => {
        const good = room.goods[i];
        const sku = cart.option(good);
        const taken = cart.taken.has(good.id);
        const shown = open === good.id;
        const selected = cart.selected === good.id;
        return (
          <div
            key={good.id}
            className="el-spot"
            style={spotStyle(spot, Boolean(phoneCover))}
            data-taken={taken || undefined}
            data-open={shown || selected || undefined}
            data-above={spot.y > 62 || undefined}
          >
            <Button
              variant="plain"
              size="none"
              aria-pressed={selected}
              aria-label={`${good.name} 정보 보기${taken ? " · 장바구니에 있음" : ""}`}
              onPointerEnter={({ pointerType }) =>
                pointerType === "mouse" && onOpen(good.id)
              }
              onFocus={({ currentTarget }) =>
                currentTarget.matches(":focus-visible") && onOpen(good.id)
              }
              onClick={() => {
                onOpen(good.id);
                cart.select(selected ? null : good.id);
              }}
            >
              <i aria-hidden="true">{taken && <CheckIcon />}</i>
            </Button>
            {shown && !selected && (
              <div className="el-tag" role="status">
                <Link href={`/products/${good.id}`}>{good.name}</Link>
                <span>{goodSize(good, sku)}</span>
                {good.sponsor && <small>{good.sponsor}</small>}
                <b>{sku ? formatMoney(sku.price) : text.soldOut}</b>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export const goodSize = (good: RoomGood, sku?: RoomGood["skus"][number]) =>
  [good.size, good.skus.length > 1 && sku?.optionLabel]
    .filter(Boolean)
    .join(" · ");

export function TakeButton({
  good,
  taken,
  cart,
}: {
  good: RoomGood;
  taken: boolean;
  cart: RoomCart;
}) {
  const sku = cart.option(good);
  if (good.skus.length > 1 && sku)
    return (
      <Button
        variant="plain"
        size="none"
        className="el-take"
        aria-label={good.name + " 옵션 선택"}
        onClick={() => cart.select(good.id)}
      >
        {taken ? "수량·옵션" : "옵션"}
      </Button>
    );
  if (!sku && !taken) return <span className="el-take">{text.soldOut}</span>;
  if (!cart.me)
    return (
      <Link href="/login" className="el-take">
        {text.loginToTake}
      </Link>
    );
  return (
    <Button
      variant="plain"
      size="none"
      className="el-take"
      disabled={cart.busy}
      data-taken={taken || undefined}
      aria-label={`${good.name} ${taken ? text.drop : text.take}`}
      onClick={() =>
        void (taken ? cart.drop(good.id) : sku && cart.take(sku.id))
      }
    >
      {taken ? text.drop : text.take}
    </Button>
  );
}
