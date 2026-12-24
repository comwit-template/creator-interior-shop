"use client";
import { Suspense, useState } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { Pager } from "@/lib/components/ui/pager";
import { storefrontText as text } from "@/lib/ui-text";
import { RoomCard } from "@/services/app/_components/room-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { ROOMS_FIRST, useRooms } from "@/services/app/state/rooms";

export default function Rooms() {
  return (
    <AppScreen>
      <main className="el-rooms">
        <h1 className="shop-page-title">{text.rooms}</h1>
        <Suspense fallback={<div className="el-room-grid" aria-busy="true" />}>
          <RoomGrid />
        </Suspense>
        <ShopFooter />
      </main>
    </AppScreen>
  );
}

function RoomGrid() {
  const [page, setPage] = useState(1);
  const list = useRooms((s) => s.list.suspend({ ...ROOMS_FIRST, page }));
  if (list.isError) return <p role="alert">{list.error}</p>;
  if (!list.data.items.length)
    return <EmptyState title="아직 올린 방이 없어요." />;
  return (
    <>
      <ul className="el-room-grid">
        {list.data.items.map((room) => (
          <li key={room.id}>
            <RoomCard room={room} />
          </li>
        ))}
      </ul>
      <Pager
        className="mt-10"
        page={list.data.page}
        totalPages={list.data.totalPages}
        onChange={setPage}
      />
    </>
  );
}
