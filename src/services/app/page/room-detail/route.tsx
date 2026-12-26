"use client";

import { useParams, usePathname } from "next/navigation";
import RoomDetail from "./index";

/** 상세 라우트 `rooms/[id]` 의 본문. id 를 클라에서 읽어 라우트가 정적으로 남는다. */
export function RoomDetailRoute() {
  // 전환 중 남은 화면이 주문 등 다른 상세 경로의 id를 읽지 않도록 한다.
  const path = usePathname();
  const { id } = useParams<{ id?: string }>();
  return <RoomDetail roomId={path.startsWith("/rooms/") ? id : undefined} />;
}
