"use client";
import Link from "next/link";
import type { CSSProperties } from "react";
import { CheckIcon } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import {
  formatMoney,
  pictured,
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

/** 크기와 옵션. 이름 아래에 한 줄로 나온다. */
export const goodSize = (good: RoomGood) =>
  [good.size, good.skus.length > 1 && pictured(good)?.optionLabel]
    .filter(Boolean)
    .join(" · ");

/**
 * 천장에서 내려다본 방. 사진 속 물건을 누르면 바로 담고 이름표에 이름, 크기, 값이 뜬다.
 * 자리는 관리자에서 사진 위에 찍어 정한다.
 */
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
  // 휴대폰에서는 이름표가 사진 끝에 한 줄로 붙는다. 다른 자리를 가리지 않는 쪽을 고른다.
  const heights = spots.map((spot) => (phoneCover ? spot.phoneY : spot.y));
  const crowded = (near: (y: number) => boolean) => heights.filter(near).length;
  const atTop = crowded((y) => y > 78) > crowded((y) => y < 20);
  return (
    <div
      className="el-plan"
      data-tall={phoneCover ? "" : undefined}
      data-tag-top={atTop || undefined}
      onPointerLeave={({ pointerType }) =>
        pointerType === "mouse" && onOpen(null)
      }
    >
      <picture onClick={() => onOpen(null)}>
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
        const sku = pictured(good);
        const taken = cart.taken.has(good.id);
        const shown = open === good.id;
        return (
          <div
            key={good.id}
            className="el-spot"
            style={spotStyle(spot, Boolean(phoneCover))}
            data-taken={taken || undefined}
            data-open={shown || undefined}
            data-above={spot.y > 62 || undefined}
          >
            <Button
              variant="plain"
              size="none"
              aria-pressed={taken}
              aria-label={`${good.name} ${taken ? text.taken : text.take}`}
              onPointerEnter={({ pointerType }) =>
                pointerType === "mouse" && onOpen(good.id)
              }
              onFocus={({ currentTarget }) =>
                currentTarget.matches(":focus-visible") && onOpen(good.id)
              }
              onClick={() => {
                onOpen(good.id);
                if (!taken && sku && cart.me) void cart.take(sku.id);
              }}
            >
              <i aria-hidden="true">{taken && <CheckIcon />}</i>
            </Button>
            {shown && <Tag good={good} taken={taken} cart={cart} />}
          </div>
        );
      })}
    </div>
  );
}

function Tag({
  good,
  taken,
  cart,
}: {
  good: RoomGood;
  taken: boolean;
  cart: RoomCart;
}) {
  const sku = pictured(good);
  return (
    <div className="el-tag" role="status">
      <Link href={`/products/${good.id}`}>{good.name}</Link>
      <span>{goodSize(good)}</span>
      {good.sponsor && <small>{good.sponsor}</small>}
      <p>
        <b>{sku ? formatMoney(sku.price) : good.priceLabel}</b>
        <TakeButton good={good} taken={taken} cart={cart} />
      </p>
    </div>
  );
}

/** 담기와 빼기. 이름표, 물건 줄이 함께 쓴다. */
export function TakeButton({
  good,
  taken,
  cart,
}: {
  good: RoomGood;
  taken: boolean;
  cart: RoomCart;
}) {
  const sku = pictured(good);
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
