"use client";
import Link from "next/link";
import { formatMoney, type RoomView } from "@/lib/commerce";
import { GoodRow } from "./good-row";
import { Button } from "@/lib/components/ui/button";
import { goodSize, TakeButton } from "./room-plan";
import type { RoomCart } from "./use-room-cart";

/** 사진 아래에 붙는 그 방의 물건 한 줄. 사진에서 가리키는 물건이 함께 밝아진다. */
export function RoomShelf({
  room,
  cart,
  open,
  onOpen,
}: {
  room: RoomView;
  cart: RoomCart;
  open: string | null;
  onOpen(productId: string | null): void;
}) {
  const selected = room.goods.find((good) => good.id === cart.selected);
  if (selected)
    return (
      <div className="el-selection">
        <ul>
          <GoodRow good={selected} cart={cart} />
        </ul>
        <Button size="none" variant="plain" onClick={() => cart.select(null)}>
          {room.title} 상품 목록 보기
        </Button>
      </div>
    );
  return (
    <ul className="el-shelf" aria-label={`${room.title}에 놓인 물건`}>
      {room.goods.map((good) => {
        const taken = cart.taken.has(good.id);
        const sku = cart.option(good);
        const image = sku?.photo ?? good.image;
        const size = goodSize(good, sku);
        return (
          <li
            key={good.id}
            data-open={open === good.id || undefined}
            onPointerEnter={({ pointerType }) =>
              pointerType === "mouse" && onOpen(good.id)
            }
            onPointerLeave={({ pointerType }) =>
              pointerType === "mouse" && onOpen(null)
            }
          >
            {image && (
              <Link
                href={`/products/${good.id}`}
                aria-hidden="true"
                tabIndex={-1}
              >
                <img
                  src={image.thumb ?? image.url}
                  width={image.width}
                  height={image.height}
                  alt=""
                />
              </Link>
            )}
            <Link href={`/products/${good.id}`}>{good.name}</Link>
            <span>{size || good.sponsor}</span>
            {size && good.sponsor && <small>{good.sponsor}</small>}
            <p>
              {sku ? formatMoney(sku.price) : good.priceLabel}
              <TakeButton good={good} taken={taken} cart={cart} />
            </p>
          </li>
        );
      })}
    </ul>
  );
}
