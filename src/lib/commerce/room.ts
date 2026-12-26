import { z } from "zod";
import { imageSchema } from "./image";
import type { CartView, ProductView } from "./types";
import type { ImageAsset } from "@/lib/image";

/** 사진의 왼쪽 위에서 잰 자리. 0~100 (%) */
const percent = z.number().min(0).max(100);

export const roomSchema = z
  .object({
    id: z.string().uuid().optional(),
    slug: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "주소는 영문 소문자, 숫자, 하이픈만 써주세요.",
      ),
    title: z.string().trim().min(1, "방 이름을 적어주세요.").max(20),
    summary: z.string().trim().max(160).default(""),
    status: z.enum(["draft", "active"]).default("draft"),
    /** 작은 수가 먼저 나온다. 홈 첫 화면도 이 순서로 넘어간다. */
    position: z.number().int().min(0).max(9999).default(0),
    /** 천장에서 내려다본 가로 2:1 사진. */
    cover: imageSchema,
    /** 휴대폰에서 보일 같은 방의 세로 4:5 사진. 비우면 `cover` 를 그대로 쓴다. */
    phoneCover: imageSchema.optional(),
    /** 상품을 선택하는 자리. 사진이 두 장이라 자리도 따로 적는다. */
    spots: z
      .array(
        z.object({
          productId: z.string().uuid(),
          x: percent,
          y: percent,
          phoneX: percent,
          phoneY: percent,
        }),
      )
      .max(20)
      .default([]),
    /** 이 방에서 지내는 모습. 세로 4:5. */
    photos: z.array(imageSchema).max(6).default([]),
  })
  .superRefine(({ spots }, ctx) => {
    if (new Set(spots.map((spot) => spot.productId)).size !== spots.length)
      ctx.addIssue({
        code: "custom",
        path: ["spots"],
        message: "한 방에 같은 상품은 한 번만 놓을 수 있습니다.",
      });
  });
export type RoomInput = z.infer<typeof roomSchema>;
export type Spot = RoomInput["spots"][number];

/** 방에서 바로 담는 상품. 목록에도 실리므로 필요한 것만 추린다. */
export type RoomGood = {
  id: string;
  name: string;
  image: ImageAsset | null;
  priceLabel: string;
  /** 협찬·제휴 표시. 이름 옆에 나온다. */
  sponsor: string;
  /** 상품 정보에 적은 "크기". */
  size: string;
  skus: {
    photo?: ImageAsset;
    available?: number;
    id: string;
    optionLabel: string;
    price: number;
    buyable: boolean;
  }[];
};
export type RoomView = Omit<RoomInput, "id"> & {
  id: string;
  /** `spots` 와 같은 순서. 지금 파는 상품만. */
  goods: RoomGood[];
};

/** 상품 정보에서 크기를 찾는 이름. */
const SIZE = "크기";
export const productSize = ({ facts }: ProductView["detail"]) =>
  facts.find(({ name }) => name === SIZE)?.value ?? "";

export const toRoomGood = (product: ProductView): RoomGood => ({
  id: product.id,
  name: product.name,
  image: product.images[0] ?? null,
  priceLabel: product.priceLabel,
  sponsor: product.detail.sponsor,
  size: productSize(product.detail),
  skus: product.skus.map(
    ({ id, optionLabel, price, active, available, options }) => ({
      available,
      photo: product.images.find(({ url }) =>
        product.detail.swatches.some(
          (swatch) =>
            swatch.image === url &&
            options.some((o) => o.value === swatch.value),
        ),
      ),
      id,
      optionLabel,
      price,
      buyable: active && available > 0,
    }),
  ),
});

/** 지금 팔지 않는 상품은 자리와 목록에서 함께 빠진다. */
export function withGoods(
  room: Omit<RoomView, "goods">,
  products: ReadonlyMap<string, ProductView>,
): RoomView {
  const spots = room.spots.filter(({ productId }) => products.has(productId));
  return {
    ...room,
    spots,
    goods: spots.map(({ productId }) => toRoomGood(products.get(productId)!)),
  };
}

/** 옵션은 값이 낮은 순서로 온다. 별도 선택이 없으면 구매 가능한 첫 옵션을 표시한다. */
export const pictured = (good: RoomGood) =>
  good.skus.find((sku) => sku.buyable);

type Line = Pick<
  CartView["items"][number],
  "skuId" | "productId" | "quantity" | "unitPrice"
>;
/** 이 방의 물건 가운데 장바구니에 담은 것과 그 합계, 아직 담지 않은 것. */
export function roomCart(
  goods: RoomGood[],
  cart: readonly Line[],
  choices: Record<string, string> = {},
) {
  const ids = new Set(goods.map((good) => good.id));
  const lines = cart.filter((line) => ids.has(line.productId));
  const taken = new Set(lines.map((line) => line.productId));
  const left = goods.flatMap((good) => {
    const sku = taken.has(good.id)
      ? undefined
      : (good.skus.find(
          (item) => item.id === choices[good.id] && item.buyable,
        ) ?? pictured(good));
    return sku ? [{ good, sku }] : [];
  });
  return {
    taken,
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    total: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
    left,
    leftTotal: left.reduce((sum, { sku }) => sum + sku.price, 0),
  };
}

/** 한 번에 담을 때 이미 장바구니에 있는 것은 수량을 건드리지 않는다. */
export function notInCart(skuIds: string[], cart: { skuId: string }[]) {
  const there = new Set(cart.map((item) => item.skuId));
  return [...new Set(skuIds)].filter((id) => !there.has(id));
}
