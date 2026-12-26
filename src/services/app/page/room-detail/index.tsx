"use client";

import Link from "next/link";
import { Suspense } from "react";

import type { RoomView } from "@/lib/commerce";
import { keepPreviousKey } from "@/lib/state";
import { storefrontText as text } from "@/lib/ui-text";
import { RoomCard } from "@/services/app/_components/room-card";
import { RoomPlan } from "@/services/app/_components/room-plan";
import { RoomSum } from "@/services/app/_components/room-sum";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useRoomCart } from "@/services/app/_components/use-room-cart";
import { ROOMS_FIRST, useRooms } from "@/services/app/state/rooms";
import { GoodRow } from "@/services/app/_components/good-row";

/** 방 하나. 사진에서 고른 상품을 목록 맨 앞에 놓고, 방의 합계를 본다. */
export default function RoomDetail({ roomId }: { roomId: string | undefined }) {
  const detail = useRooms((s) => s.detail.suspend(roomId ?? keepPreviousKey));
  const room = detail.data;
  if (roomId == null && !room && !detail.isSuccess) return null;
  if (!room)
    return (
      <main className="el-missing">
        <h1 className="shop-page-title">방을 찾을 수 없어요</h1>
        <Link href="/rooms" className="el-button">
          방 모두 보기
        </Link>
      </main>
    );
  return <Room key={room.id} room={room} />;
}

function Room({ room }: { room: RoomView }) {
  const { open, actions } = useRooms((s) => ({
    open: s.pointed,
    actions: s.actions,
  }));
  const cart = useRoomCart(room.goods);
  const goods = room.goods.toSorted(
    (a, b) => Number(b.id === cart.selected) - Number(a.id === cart.selected),
  );
  return (
    <main className="el-room-page">
      <div className="el-room-top">
        <RoomPlan
          room={room}
          cart={cart}
          open={open}
          onOpen={actions.point}
          first
        />
      </div>
      <div className="el-room-body" data-selected={cart.selected || undefined}>
        <div className="el-room-title">
          <h1 className="shop-page-title">{room.title}</h1>
          {room.summary && <p>{room.summary}</p>}
        </div>
        {room.goods.length > 0 && (
          <section aria-label={`${room.title}에 놓인 물건`}>
            <ul className="el-goods">
              {goods.map((good) => (
                <GoodRow key={good.id} good={good} cart={cart} />
              ))}
            </ul>
            <RoomSum title={room.title} cart={cart} />
          </section>
        )}
        {room.photos.length > 0 && (
          <div className="el-life">
            {room.photos.map((photo) => (
              <img
                key={photo.url}
                src={photo.url}
                width={photo.width}
                height={photo.height}
                alt=""
                loading="lazy"
              />
            ))}
          </div>
        )}
      </div>
      <Suspense fallback={null}>
        <OtherRooms roomId={room.id} />
      </Suspense>
      <ShopFooter />
    </main>
  );
}

function OtherRooms({ roomId }: { roomId: string }) {
  const list = useRooms((s) => s.list.suspend(ROOMS_FIRST));
  const others = list.data.items.filter(({ id }) => id !== roomId);
  if (!others.length) return null;
  return (
    <section className="el-section">
      <div className="el-section-head">
        <h2>{text.otherRooms}</h2>
      </div>
      <ul className="el-room-grid" data-small="">
        {others.slice(0, 4).map((room) => (
          <li key={room.id}>
            <RoomCard room={room} />
          </li>
        ))}
      </ul>
    </section>
  );
}
