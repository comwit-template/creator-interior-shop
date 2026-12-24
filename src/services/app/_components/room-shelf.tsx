"use client";
import Link from "next/link";
import { formatMoney, pictured, type RoomView } from "@/lib/commerce";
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
  return (
    <ul className="el-shelf" aria-label={`${room.title}에 놓인 물건`}>
      {room.goods.map((good) => {
        const taken = cart.taken.has(good.id);
        const sku = pictured(good);
        const size = goodSize(good);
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
            {good.image && (
              <Link
                href={`/products/${good.id}`}
                aria-hidden="true"
                tabIndex={-1}
              >
                <img
                  src={good.image.thumb ?? good.image.url}
                  width={good.image.width}
                  height={good.image.height}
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
