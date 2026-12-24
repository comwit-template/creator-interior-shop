import "server-only";
import { and, asc, count, eq, isNull, like } from "drizzle-orm";
import { getDb } from "@/server/db";
import { products, roomProducts, rooms } from "@/server/db/schema";
import { type ListFilter, type RoomInput } from "@/lib/commerce";
import { atomic } from "./atomic";
import {
  audit,
  ensure,
  ensureUploaded,
  offset,
  paginate,
  stamp,
  updated,
} from "./commerce-support";
import { uuid } from "./id";
import type { PageRequest } from "./types";

export async function findAll(
  filter: ListFilter,
  pageable: PageRequest,
  publicOnly = false,
) {
  const db = await getDb();
  const where = and(
    isNull(rooms.deletedAt),
    publicOnly
      ? eq(rooms.status, "active")
      : filter.status
        ? eq(rooms.status, filter.status as RoomInput["status"])
        : undefined,
    filter.search ? like(rooms.title, `%${filter.search}%`) : undefined,
  );
  const rows = await db
    .select()
    .from(rooms)
    .where(where)
    .orderBy(asc(rooms.position), asc(rooms.id))
    .limit(pageable.limit)
    .offset(offset(pageable));
  const [total] = await db.select({ value: count() }).from(rooms).where(where);
  return paginate(rows, total.value, pageable);
}
export async function findById(id: string, publicOnly = false) {
  const db = await getDb();
  const [room] = await db
    .select()
    .from(rooms)
    .where(
      and(
        eq(rooms.id, id),
        isNull(rooms.deletedAt),
        publicOnly ? eq(rooms.status, "active") : undefined,
      ),
    );
  ensure(room, "방을 찾을 수 없습니다.", "NOT_FOUND");
  return room;
}
/** 이 상품이 놓인 공개한 방. */
export async function findByProduct(productId: string, limit = 6) {
  const db = await getDb();
  const rows = await db
    .select({ room: rooms })
    .from(roomProducts)
    .innerJoin(rooms, eq(rooms.id, roomProducts.roomId))
    .where(
      and(
        eq(roomProducts.productId, productId),
        eq(rooms.status, "active"),
        isNull(rooms.deletedAt),
      ),
    )
    .orderBy(asc(rooms.position), asc(rooms.id))
    .limit(limit);
  return rows.map((row) => row.room);
}
export async function save(input: RoomInput, actorId: string) {
  return atomic(async (tx, add) => {
    const id = input.id ?? uuid();
    if (input.id) {
      const [existing] = await tx
        .select({ id: rooms.id })
        .from(rooms)
        .where(and(eq(rooms.id, id), isNull(rooms.deletedAt)));
      ensure(existing, "방을 찾을 수 없습니다.");
    }
    const [duplicate] = await tx
      .select({ id: rooms.id })
      .from(rooms)
      .where(eq(rooms.slug, input.slug));
    ensure(!duplicate || duplicate.id === id, "이미 사용 중인 방 주소입니다.");
    await ensureUploaded(tx, [
      input.cover,
      ...(input.phoneCover ? [input.phoneCover] : []),
      ...input.photos,
    ]);
    const productIds = input.spots.map((spot) => spot.productId);
    for (const productId of productIds) {
      const [product] = await tx
        .select({ id: products.id })
        .from(products)
        .where(and(eq(products.id, productId), isNull(products.deletedAt)));
      ensure(product, "사진에 놓은 상품을 찾을 수 없습니다.");
    }
    const data = {
      slug: input.slug,
      title: input.title,
      summary: input.summary,
      status: input.status,
      position: input.position,
      cover: JSON.stringify(input.cover),
      phoneCover: input.phoneCover ? JSON.stringify(input.phoneCover) : null,
      spots: JSON.stringify(input.spots),
      photos: JSON.stringify(input.photos),
      ...updated(),
    };
    if (input.id) add(tx.update(rooms).set(data).where(eq(rooms.id, id)));
    else add(tx.insert(rooms).values({ id, ...stamp(), ...data }));
    add(tx.delete(roomProducts).where(eq(roomProducts.roomId, id)));
    for (const productId of productIds)
      add(
        tx.insert(roomProducts).values({ id: uuid(), roomId: id, productId }),
      );
    add(audit(tx, actorId, input.id ? "room.updated" : "room.created", id));
    return id;
  });
}
/** 지운 방의 주소는 다시 쓸 수 있게 비운다. */
export async function remove(id: string, actorId: string) {
  await atomic(async (tx, add) => {
    const [existing] = await tx
      .select({ slug: rooms.slug })
      .from(rooms)
      .where(and(eq(rooms.id, id), isNull(rooms.deletedAt)));
    ensure(existing, "방을 찾을 수 없습니다.");
    add(
      tx
        .update(rooms)
        .set({
          deletedAt: new Date(),
          status: "draft",
          slug: `${existing.slug}-${id}`,
          ...updated(),
        })
        .where(eq(rooms.id, id)),
    );
    add(tx.delete(roomProducts).where(eq(roomProducts.roomId, id)));
    add(audit(tx, actorId, "room.removed", id));
  });
}
