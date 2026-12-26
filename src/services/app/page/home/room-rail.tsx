"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { Button } from "@/lib/components/ui/button";
import type { RoomView } from "@/lib/commerce";
import { storefrontText as text } from "@/lib/ui-text";
import { RoomPlan } from "@/services/app/_components/room-plan";
import { RoomShelf } from "@/services/app/_components/room-shelf";
import { RoomSum } from "@/services/app/_components/room-sum";
import { useRooms } from "@/services/app/state/rooms";
import { useRoomCart } from "@/services/app/_components/use-room-cart";

/** 홈 첫 화면. 방을 옆으로 넘기면 아래의 물건과 합계도 그 방의 것으로 바뀐다. */
export function RoomRail({ rooms }: { rooms: RoomView[] }) {
  const rail = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const { open, actions } = useRooms((s) => ({
    open: s.pointed,
    actions: s.actions,
  }));
  const room = rooms[index];
  const cart = useRoomCart(room.goods);

  const go = (next: number) => {
    const slides = rail.current?.children;
    if (!rail.current || !slides) return;
    rail.current.scrollTo({
      left:
        (slides[next] as HTMLElement).offsetLeft -
        (slides[0] as HTMLElement).offsetLeft,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };
  /** 왼쪽 끝에 가장 가까운 방. 끝까지 넘겼으면 마지막 방이다. */
  const settle = (list: HTMLUListElement) => {
    const start = (list.children[0] as HTMLElement).offsetLeft;
    const away = [...list.children].map((slide) =>
      Math.abs((slide as HTMLElement).offsetLeft - start - list.scrollLeft),
    );
    const next =
      list.scrollLeft + list.clientWidth >= list.scrollWidth - 2
        ? rooms.length - 1
        : away.indexOf(Math.min(...away));
    if (next === index) return;
    setIndex(next);
    cart.select(null);
    actions.point(null);
  };

  return (
    <section className="el-home" aria-label={text.rooms}>
      <nav className="el-names" aria-label={text.pickRoom}>
        {rooms.map((item, i) => (
          <Button
            key={item.id}
            variant="plain"
            size="none"
            aria-current={i === index || undefined}
            onClick={() => go(i)}
          >
            {item.title}
          </Button>
        ))}
      </nav>
      <ul
        ref={rail}
        className="el-rail"
        onScroll={({ currentTarget }) => settle(currentTarget)}
      >
        {rooms.map((item, i) => (
          <li
            key={item.id}
            data-current={i === index || undefined}
            onClick={i === index ? undefined : () => go(i)}
          >
            <div inert={i !== index}>
              <RoomPlan
                room={item}
                cart={cart}
                open={i === index ? open : null}
                onOpen={actions.point}
                first={i === 0}
              />
            </div>
          </li>
        ))}
      </ul>
      <div className="el-room-note" key={room.id}>
        <h1>
          <Link href={`/rooms/${room.id}`}>{room.title}</Link>
        </h1>
        <p>{room.summary}</p>
      </div>
      <RoomShelf
        key={"shelf-" + room.id}
        room={room}
        cart={cart}
        open={open}
        onOpen={actions.point}
      />
      <RoomSum title={room.title} cart={cart} />
    </section>
  );
}
