import { DetailScreen } from "@/lib/components/ui/app-screen";
import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { entityId } from "@/lib/commerce";
import { buildMetadata } from "@/lib/seo";
import { sampleRooms } from "@/lib/sample-shop";
import { sampleShop } from "@/lib/shop-mode";
import { storefrontText } from "@/lib/ui-text";
import { presentRooms } from "@/server/commerce";
import { CommerceError, roomRepository } from "@/server/repository";
import { RoomDetailRoute } from "@/services/app/page/room-detail/route";

type Params = Promise<{ id: string }>;

// 상품 상세와 같은 구조다: 본문은 정적이고, 서버 조회는 generateMetadata 하나뿐이다(products/[id]/page.tsx).
async function findRoom(id: string) {
  if (sampleShop) return sampleRooms.find(id);
  if (!entityId.safeParse(id).success) return null;
  try {
    return (
      await presentRooms([await roomRepository.findById(id, true)])
    )[0];
  } catch (error) {
    if (error instanceof CommerceError && error.code === "NOT_FOUND")
      return null;
    throw error;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { id } = await params;
  const room = await findRoom(id);
  if (!room)
    return {
      title: storefrontText.pages["room-detail"],
      robots: { index: false, follow: false },
    };
  return buildMetadata({
    title: room.title,
    description: room.summary || undefined,
    path: "/rooms/" + id,
    ogImage: { ...room.cover, alt: room.title },
    type: "article",
  });
}

export default function Page() {
  return (
    <DetailScreen fallback="/rooms" title={storefrontText.pages["room-detail"]}>
      <Suspense
        fallback={
          <main className="el-room-page" aria-busy="true">
            <div className="el-room-top">
              <div className="el-plan" />
            </div>
          </main>
        }
      >
        <RoomDetailRoute />
      </Suspense>
      {/* 동적 표시. metadata 는 요청 시점에 만들고 본문은 정적으로 남긴다. */}
      <Suspense>
        <Connection />
      </Suspense>
    </DetailScreen>
  );
}

async function Connection() {
  await connection();
  return null;
}
