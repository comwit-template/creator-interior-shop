"use client";

import { useParams } from "next/navigation";
import RoomDetail from "./index";

/** 상세 라우트 `rooms/[id]` 의 본문. id 를 클라에서 읽어 라우트가 정적으로 남는다. */
export function RoomDetailRoute() {
  const { id } = useParams<{ id?: string }>();
  return <RoomDetail roomId={id} />;
}
