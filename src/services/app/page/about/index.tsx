"use client";
import Link from "next/link";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { storefrontText as text } from "@/lib/ui-text";
import { RoomCard } from "@/services/app/_components/room-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";
import { ROOMS_FIRST, useRooms } from "@/services/app/state/rooms";

/** 이 집과 사는 사람. 글과 사진은 관리자의 홈 진열에서 고친다. */
export default function About() {
  return (
    <AppScreen>
      <main className="el-story-page">
        <Suspense fallback={<div className="min-h-svh" aria-busy="true" />}>
          <Story />
          <Rooms />
        </Suspense>
        <ShopFooter />
      </main>
    </AppScreen>
  );
}

function Story() {
  const about = useCatalog((s) => s.home.suspend()).data?.about;
  if (!about?.title && !about?.text)
    return <EmptyState title="아직 소개를 적지 않았어요." />;
  const [first, ...rest] = about.images;
  return (
    <article className="el-letter">
      {first && (
        <img
          src={first.url}
          width={first.width}
          height={first.height}
          alt=""
          fetchPriority="high"
        />
      )}
      <div>
        <h1 className="shop-page-title">{about.title || text.about}</h1>
        {about.text && <p>{about.text}</p>}
        {about.links.length > 0 && (
          <nav aria-label="채널">
            {about.links.map(({ label, url }) => (
              <Link key={url} href={url} target="_blank" rel="noreferrer">
                {label}
              </Link>
            ))}
          </nav>
        )}
        {rest.map((image) => (
          <img
            key={image.url}
            src={image.url}
            width={image.width}
            height={image.height}
            alt=""
            loading="lazy"
          />
        ))}
      </div>
    </article>
  );
}

function Rooms() {
  const rooms = useRooms((s) => s.list.suspend(ROOMS_FIRST)).data.items;
  if (!rooms.length) return null;
  return (
    <section className="el-section">
      <div className="el-section-head">
        <h2>{text.rooms}</h2>
      </div>
      <ul className="el-room-grid" data-small="">
        {rooms.slice(0, 4).map((room) => (
          <li key={room.id}>
            <RoomCard room={room} />
          </li>
        ))}
      </ul>
    </section>
  );
}
