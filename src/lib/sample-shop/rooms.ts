/**
 * 견본 방. 사진은 `public/sample/room-<방>.webp`(가로 2:1)와 `room-<방>-phone.webp`(세로 4:5)다.
 * `spots` 는 사진 위에서 누르는 자리다. 왼쪽 위에서 잰 % 로 [상품 id, 가로, 세로, 휴대폰 가로, 휴대폰 세로] 를 적는다.
 */
export type SampleRoom = {
  id: string;
  title: string;
  summary: string;
  photos: string[];
  spots: [
    productId: string,
    x: number,
    y: number,
    phoneX: number,
    phoneY: number,
  ][];
};

export const rooms: SampleRoom[] = [
  {
    id: "living",
    title: "거실",
    summary: "소파 대신 러그를 깔고 낮게 지내요. 해가 드는 오전이 제일 좋아요.",
    photos: ["life-read.webp", "life-cushion.webp"],
    spots: [
      ["low-table", 56.4, 43.5, 35.7, 64],
      ["round-chair", 69.9, 56.4, 73.1, 54.9],
      ["field-rug", 42.8, 78.9, 42.8, 77],
      ["stripe-cushion", 10.1, 78.9, 13.2, 70.6],
    ],
  },
  {
    id: "kitchen",
    title: "부엌",
    summary: "흰 테이블에 파란 스툴 두 개. 요리하다 앉고, 앉아서 먹어요.",
    photos: ["life-stool.webp", "life-pour.webp"],
    spots: [
      ["blue-stool", 31.3, 83.2, 17.7, 69.4],
      ["enamel-jug", 29.4, 42.3, 54.3, 34.3],
      ["rim-plate", 20.7, 52.1, 48.4, 22.3],
      ["linen-runner", 69.7, 50.2, 50, 83.5],
    ],
  },
  {
    id: "bedroom",
    title: "침실",
    summary: "흰 이불 위에 담요 한 장. 색은 발치에만 둬요.",
    photos: ["life-bed.webp", "life-lamp.webp"],
    spots: [
      ["linen-duvet", 49.3, 46.7, 61, 45],
      ["check-blanket", 67.3, 49.3, 61, 60],
      ["tray-side-table", 20, 14.9, 27.4, 24.3],
      ["opal-lamp", 14.9, 16.3, 17.7, 16.2],
    ],
  },
  {
    id: "studio",
    title: "작업실",
    summary: "파란 상판에 종이를 펴고 다음 집을 그려요.",
    photos: ["life-draw.webp", "life-pencil.webp"],
    spots: [
      ["work-desk", 70.5, 47.4, 78.9, 38.5],
      ["canvas-chair", 52.1, 73.3, 49.2, 54.9],
      ["pen-tray", 48.2, 18.8, 48.3, 21.5],
      ["paper-basket", 87.1, 47, 82.9, 86.7],
    ],
  },
];
