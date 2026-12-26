"use client";
import Link from "next/link";
import type { CSSProperties } from "react";
import { formatMoney, pictured, type RoomView } from "@/lib/commerce";
import { storefrontText as text } from "@/lib/ui-text";

/** 방 하나. 넓은 화면에서는 가로 사진, 휴대폰에서는 세로 사진이 나온다. */
export function RoomCard({ room }: { room: RoomView }) {
  const { cover, phoneCover, goods } = room;
  const available = goods.filter((good) => pictured(good));
  const total = available.reduce(
    (sum, good) => sum + (pictured(good)?.price ?? 0),
    0,
  );
  return (
    <Link href={`/rooms/${room.id}`} className="el-room">
      <picture>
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
          alt=""
          loading="lazy"
        />
      </picture>
      <b>{room.title}</b>
      {available.length > 0 && (
        <small>
          {available.length}종 각 1개 · {formatMoney(total)}
          {available.some((good) =>
            good.skus.some(
              (sku) => sku.buyable && sku.price !== pictured(good)?.price,
            ),
          ) && "부터"}
        </small>
      )}
    </Link>
  );
}

/** 상품 상세에서 그 물건이 놓인 자리를 크게 보여 준다. */
export function RoomCloseUp({
  room,
  productId,
}: {
  room: RoomView;
  productId: string;
}) {
  const spot = room.spots.find((item) => item.productId === productId);
  if (!spot) return null;
  return (
    <Link
      href={`/rooms/${room.id}`}
      className="el-close-up"
      style={{ "--x": spot.x, "--y": spot.y } as CSSProperties}
    >
      <img
        src={room.cover.url}
        width={room.cover.width}
        height={room.cover.height}
        alt=""
        loading="lazy"
      />
      <i aria-hidden="true" />
      <span>
        {room.title}
        {text.placedIn}
      </span>
    </Link>
  );
}
