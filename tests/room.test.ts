import { expect, it } from "vitest";
import {
  notInCart,
  roomCart,
  roomSchema,
  withGoods,
  type RoomGood,
} from "@/lib/commerce";
import { sampleData, sampleRooms } from "@/lib/sample-shop";

const { rooms, products } = sampleData;
const good = (id: string, ...stock: boolean[]): RoomGood => ({
  id,
  name: id,
  image: null,
  priceLabel: "",
  sponsor: "",
  size: "",
  skus: stock.map((buyable, i) => ({
    id: `${id}-${i + 1}`,
    optionLabel: "",
    price: 1000 * (i + 1),
    buyable,
  })),
});
const line = (productId: string, n: number, quantity: number) => ({
  skuId: `${productId}-${n}`,
  productId,
  quantity,
  unitPrice: 1000 * n,
});

it("adds up only what this room has in the cart and offers the rest", () => {
  const goods = [
    good("rug", true, true),
    good("chair", true),
    good("gone", false),
    good("lamp", false, true),
  ];
  const empty = roomCart(goods, []);
  expect(empty).toMatchObject({
    count: 0,
    total: 0,
    leftTotal: 1000 + 1000 + 2000,
  });
  // 품절은 빠지고, 첫 옵션이 품절이면 살 수 있는 다음 옵션이다.
  expect(empty.left.map(({ sku }) => sku.id)).toEqual([
    "rug-1",
    "chair-1",
    "lamp-2",
  ]);

  // 다른 옵션으로 담아도, 수량을 늘려도 같은 물건으로 센다. 다른 방의 것은 세지 않는다.
  const some = roomCart(goods, [
    line("rug", 2, 1),
    line("chair", 1, 3),
    line("elsewhere", 1, 5),
  ]);
  expect(some).toMatchObject({ count: 4, total: 2000 + 3000, leftTotal: 2000 });
  expect([...some.taken]).toEqual(["rug", "chair"]);
  expect(some.left.map(({ sku }) => sku.id)).toEqual(["lamp-2"]);
});

it("uses selected options for the room total and skips items already added", () => {
  const goods = [good("rug", true, true), good("lamp", false, true)];
  const choices = { rug: "rug-2", lamp: "lamp-1" };
  const empty = roomCart(goods, [], choices);
  expect(empty.leftTotal).toBe(4000);
  expect(empty.left.map((item) => item.sku.id)).toEqual(["rug-2", "lamp-2"]);
  expect(roomCart(goods, [line("rug", 1, 2)], choices).leftTotal).toBe(2000);
});

it("keeps every spot next to its own product when something is not on sale", () => {
  const [{ goods: _goods, ...room }] = rooms;
  const [, second] = room.spots;
  const shown = withGoods(
    room,
    new Map(
      products
        .filter(({ id }) => id !== second.productId)
        .map((p) => [p.id, p]),
    ),
  );
  expect(shown.spots).toHaveLength(room.spots.length - 1);
  expect(shown.goods.map(({ id }) => id)).toEqual(
    shown.spots.map(({ productId }) => productId),
  );
});

it("ships sample rooms that the admin form accepts, with a spot set on both photos", () => {
  const uuid = new Map(products.map((p) => [p.id, crypto.randomUUID()]));
  for (const { id: _id, goods, ...room } of rooms) {
    const saved = JSON.parse(
      JSON.stringify(room).replaceAll('"/sample/', '"https://assets.invalid/'),
    );
    for (const spot of saved.spots) spot.productId = uuid.get(spot.productId);
    const result = roomSchema.safeParse(saved);
    expect(result.error?.issues ?? [], room.title).toEqual([]);
    expect(goods.length).toBe(room.spots.length);
    expect(goods.length).toBeGreaterThan(0);
    // 자리가 사진 가장자리에 걸리거나 서로 겹치면 누르기 어렵다.
    const far = (a: number[], b: number[], ratio: number) =>
      Math.hypot(a[0] - b[0], (a[1] - b[1]) / ratio);
    room.spots.forEach((spot, i) => {
      for (const value of [spot.x, spot.y, spot.phoneX, spot.phoneY]) {
        expect(value).toBeGreaterThan(5);
        expect(value).toBeLessThan(95);
      }
      for (const other of room.spots.slice(i + 1)) {
        expect(
          far([spot.x, spot.y], [other.x, other.y], 2),
          `${room.title} ${spot.productId} ${other.productId}`,
        ).toBeGreaterThan(4);
        expect(
          far([spot.phoneX, spot.phoneY], [other.phoneX, other.phoneY], 0.8),
          `${room.title} 휴대폰 ${spot.productId} ${other.productId}`,
        ).toBeGreaterThan(12);
      }
    });
  }
});
it("refuses the same product twice in one room and spots outside the photo", () => {
  const image = { url: "https://assets.invalid/a.webp", width: 2, height: 1 };
  const spot = {
    productId: crypto.randomUUID(),
    x: 10,
    y: 10,
    phoneX: 10,
    phoneY: 10,
  };
  const room = { slug: "a", title: "거실", cover: image };
  expect(roomSchema.safeParse({ ...room, spots: [spot] }).success).toBe(true);
  expect(
    roomSchema.safeParse({ ...room, spots: [spot, spot] }).error?.issues[0]
      .message,
  ).toContain("한 번만");
  expect(
    roomSchema.safeParse({ ...room, spots: [{ ...spot, x: 101 }] }).success,
  ).toBe(false);
});
it("finds the rooms a product stands in", async () => {
  for (const { id } of products)
    expect(
      (await sampleRooms.findByProduct(id)).every(({ goods }) =>
        goods.some((item) => item.id === id),
      ),
    ).toBe(true);
  expect(await sampleRooms.findByProduct("missing")).toEqual([]);
  expect(await sampleRooms.find("missing")).toBeNull();
});

it("adds a room once and leaves what is already in the cart alone", () => {
  const cart = [{ skuId: "rug-1" }, { skuId: "chair-1" }];
  expect(notInCart(["rug-1", "lamp-1", "lamp-1"], cart)).toEqual(["lamp-1"]);
  expect(notInCart(["rug-1"], cart)).toEqual([]);
});
