/**
 * 견본 상점의 상품과 홈. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 방은 `rooms.ts` 에 있다. 사진은 `public/sample/` 에 두고 확장자까지 적는다.
 * 카테고리와 상품의 `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 */
type Option = { name: string; values: string[] };
export type SampleItem = {
  id: string;
  name: string;
  category: string;
  /** 옵션마다 값이 다르면 옵션 순서대로 적는다. 낮은 값이 먼저다. */
  price: number | number[];
  description: string;
  images: string[];
  /** 상품 선택에 필요한 정보. 상세에서 이름 가까이에 나온다. */
  note?: string;
  /** 협찬·제휴 표시. 상품 이름 옆에 나온다. */
  sponsor?: string;
  /** 옵션마다 값을 모두 곱해 SKU 를 만든다. 비우면 옵션 없는 상품 하나다. */
  options?: Option[];
  /** 품절로 보일 옵션 조합. 값을 `/` 로 잇는다. */
  soldOut?: string[];
  /** 옵션 값에 붙이는 색과 사진. */
  swatches?: { value: string; color?: string; image?: string }[];
  scenes?: { image: string; title: string; text: string }[];
  facts?: [name: string, value: string][];
  table?: { title: string; columns: string[]; rows: string[][] };
};

/** 상품 사진은 1:1 이다. 가까이 찍은 사진(`-close`)과 생활 사진(`life-`)은 4:5, 방은 2:1 과 4:5 다. */
export function pictureSize(file: string): [width: number, height: number] {
  if (/^room-.+-phone\.webp$/.test(file)) return [1080, 1350];
  if (file.startsWith("room-")) return [1760, 880];
  if (file.startsWith("life-") || file.endsWith("-close.webp"))
    return [1040, 1300];
  return [1200, 1200];
}
/** 모든 견본 사진에는 목록에서 쓰는 작은 사진(`-s.webp`)이 있다. */
export const thumbOf = (file: string) => file.replace(".webp", "-s.webp");

/** 파는 사람만 아는 정보. 견본에는 지어 적지 않는다. */
const facts = (material: string, size?: string) =>
  [
    ["소재", material],
    ...(size ? ([["크기", size]] as [string, string][]) : []),
  ] satisfies [string, string][];

export const categories = [
  { id: "furniture", name: "가구", image: "round-chair.webp" },
  { id: "fabric", name: "패브릭", image: "check-blanket.webp" },
  { id: "table", name: "식탁", image: "enamel-jug.webp" },
  { id: "small", name: "조명과 소품", image: "opal-lamp.webp" },
];

export const items: SampleItem[] = [
  {
    id: "round-chair",
    name: "라운드백 체어",
    category: "furniture",
    price: 548000,
    description: "등받이가 옆까지 둥글게 이어지는 낮은 의자입니다.",
    note: "폭은 72cm, 깊이는 70cm입니다. 러그 위에 의자를 올릴 때는 다리까지 들어갈 자리를 잡아 주세요.",
    images: ["round-chair.webp", "round-chair-close.webp"],
    scenes: [
      {
        image: "life-read.webp",
        title: "낮은 좌판",
        text: "바닥에 앉을 때는 좌판에 등을 기댈 수 있습니다.",
      },
    ],
    facts: facts("면 부클레, 체리목", "72 × 70 × 66cm"),
  },
  {
    id: "field-rug",
    name: "필드 러그",
    category: "fabric",
    price: [328000, 456000],
    description:
      "짧은 양모로 평평하게 짠 러그입니다. 양 끝에 면 술을 달았습니다.",
    note: "의자 앞쪽만 러그에 걸칠지, 의자 전체를 올릴지에 따라 두 크기 중에서 고를 수 있습니다.",
    images: ["field-rug.webp", "field-rug-close.webp"],
    options: [{ name: "크기", values: ["170 × 240cm", "200 × 300cm"] }],
    scenes: [
      {
        image: "life-rug.webp",
        title: "탁자와 의자 배치",
        text: "탁자 양옆에 의자를 놓을 공간까지 더해 러그 크기를 비교해 보세요.",
      },
    ],
    facts: facts("양모, 면 술"),
    table: {
      title: "러그 크기별 배치 예시",
      columns: ["러그 크기", "낮은 탁자", "의자"],
      rows: [
        ["170 × 240cm", "120cm까지", "앞쪽만"],
        ["200 × 300cm", "150cm까지", "의자 전체"],
      ],
    },
  },
  {
    id: "blue-stool",
    name: "키친 스툴",
    category: "furniture",
    price: 138000,
    description:
      "체리목 다리에 둥근 좌판을 얹었습니다. 좌판 색은 파랑과 흰색 두 가지입니다.",
    note: "등받이가 없어 식탁 밑에 넣어 둘 수 있습니다. 바닥에서 식탁 가로대까지 40cm 넘게 여유가 있는지 확인해 보세요.",
    images: [
      "blue-stool.webp",
      "blue-stool-white.webp",
      "blue-stool-close.webp",
    ],
    options: [{ name: "색상", values: ["파랑", "흰색"] }],
    swatches: [
      { value: "파랑", color: "#1f3a6e", image: "blue-stool.webp" },
      { value: "흰색", color: "#f6f5f1", image: "blue-stool-white.webp" },
    ],
    scenes: [
      {
        image: "life-stool.webp",
        title: "식탁 옆 보조 의자",
        text: "좌판 지름은 32cm입니다. 스툴을 두 개 나란히 둘 때는 식탁 다리 사이의 폭도 확인해 주세요.",
      },
    ],
    facts: facts("체리목, 유광 도장", "지름 32cm, 높이 40cm"),
  },
  {
    id: "opal-lamp",
    name: "오팔 램프",
    category: "small",
    price: 126000,
    description: "체리목 받침에 둥근 오팔 유리를 올린 탁상등입니다.",
    note: "높이는 20cm입니다. 침대 옆에 둘 때는 협탁 높이에 20cm를 더하면 조명 윗부분의 위치를 가늠할 수 있습니다.",
    images: ["opal-lamp.webp", "opal-lamp-close.webp"],
    scenes: [
      {
        image: "life-lamp.webp",
        title: "협탁 위 여유 공간",
        text: "지름 16cm의 램프와 함께 둘 책이나 안경의 자리도 고려해 보세요.",
      },
    ],
    facts: facts("오팔 유리, 체리목", "지름 16cm, 높이 20cm"),
  },
  {
    id: "low-table",
    name: "로우 테이블",
    category: "furniture",
    price: 468000,
    description: "네 모서리를 둥글게 다듬은 체리목 좌식 탁자입니다.",
    note: "높이는 32cm입니다. 바닥에 앉거나 방석을 깔고 앉을 때의 팔꿈치 높이와 비교해 보세요.",
    images: ["low-table.webp", "low-table-close.webp"],
    scenes: [
      {
        image: "life-cup.webp",
        title: "러그와 함께 놓을 때",
        text: "폭 120cm의 탁자를 러그 가운데 놓고 양옆에 쿠션을 둘 수 있습니다.",
      },
    ],
    facts: facts("체리목, 식물성 오일", "120 × 84 × 32cm"),
  },
  {
    id: "enamel-jug",
    name: "에나멜 저그",
    category: "table",
    price: 64000,
    sponsor: "광고 · 제품 제공",
    description:
      "강철에 에나멜을 입힌 물병입니다. 안쪽은 흰색, 바깥은 파랑입니다.",
    note: "높이 20cm, 지름 14cm로 식탁 위 물병이나 작은 꽃병으로 쓸 수 있습니다.",
    images: ["enamel-jug.webp", "enamel-jug-close.webp"],
    scenes: [
      {
        image: "life-pour.webp",
        title: "물을 따를 때",
        text: "주둥이가 좁아 물을 가늘게 따를 수 있습니다.",
      },
    ],
    facts: facts("강철, 에나멜", "지름 14cm, 높이 20cm"),
  },
  {
    id: "stripe-cushion",
    name: "세 줄 쿠션",
    category: "fabric",
    price: 48000,
    description: "두꺼운 리넨에 파란 줄 세 개를 짜 넣은 정사각형 쿠션입니다.",
    note: "가로세로 45cm로, 가격에 쿠션 솜이 포함됩니다.",
    images: ["stripe-cushion.webp", "stripe-cushion-close.webp"],
    scenes: [
      {
        image: "life-cushion.webp",
        title: "등받이와 허리 사이",
        text: "좌판이 깊은 의자에서는 쿠션을 등 뒤에 받쳐 앉는 깊이를 조절할 수 있습니다.",
      },
    ],
    facts: facts("리넨, 솜 포함", "45 × 45cm"),
  },
  {
    id: "work-desk",
    name: "파란 상판 책상",
    category: "furniture",
    price: 720000,
    description: "리놀륨 상판 가장자리를 체리목으로 마감한 책상입니다.",
    note: "폭 130cm, 깊이 57cm입니다. A3 용지 두 장을 나란히 놓고 작업할 수 있습니다.",
    images: ["work-desk.webp", "work-desk-close.webp"],
    scenes: [
      {
        image: "life-draw.webp",
        title: "책상 옆 수납",
        text: "긴 도면은 말아서 책상 옆 바구니에 세우고 자주 쓰는 필기구는 상판 뒤쪽에 모아 두세요.",
      },
    ],
    facts: facts("리놀륨, 체리목", "130 × 57 × 73cm"),
  },
  {
    id: "linen-duvet",
    name: "워시드 리넨 이불 커버",
    category: "fabric",
    price: [168000, 198000],
    description: "흰 리넨 가장자리에 파란 선을 넣은 이불 커버입니다.",
    note: "퀸과 킹 모두 길이는 210cm입니다. 이불솜 폭이 200cm라면 퀸, 240cm라면 킹이 맞습니다.",
    images: ["linen-duvet.webp", "linen-duvet-close.webp"],
    options: [{ name: "크기", values: ["퀸 200 × 210cm", "킹 240 × 210cm"] }],
    scenes: [
      {
        image: "life-bed.webp",
        title: "이불솜 고정",
        text: "커버 안쪽 모서리의 끈으로 이불솜을 묶을 수 있습니다.",
      },
    ],
    facts: facts("리넨 100%"),
  },
  {
    id: "canvas-chair",
    name: "캔버스 의자",
    category: "furniture",
    price: 286000,
    description: "체리목 틀에 두꺼운 면 캔버스를 팽팽하게 씌운 의자입니다.",
    note: "폭은 49cm입니다. 책상과 식탁을 오가며 쓴다면 두 곳 모두 다리 사이에 의자가 들어가는지 확인해 보세요.",
    images: ["canvas-chair.webp", "canvas-chair-close.webp"],
    scenes: [
      {
        image: "life-draw.webp",
        title: "책상 앞 공간",
        text: "의자 깊이는 50cm입니다. 앉고 일어설 때 뒤로 뺄 공간까지 여유를 두면 좋습니다.",
      },
    ],
    facts: facts("체리목, 면 캔버스", "49 × 50 × 78cm"),
  },
  {
    id: "rim-plate",
    name: "파란 선 접시",
    category: "table",
    price: 29000,
    description: "테두리를 낮게 세우고 파란 선을 두른 석기 접시입니다.",
    note: "지름 26cm로 토스트와 곁들임을 함께 담거나 파스타 한 접시를 내기 좋은 크기입니다.",
    images: ["rim-plate.webp", "rim-plate-close.webp"],
    scenes: [
      {
        image: "life-plates.webp",
        title: "소스가 있는 요리",
        text: "가장자리가 살짝 올라와 소스가 있는 음식도 담을 수 있습니다.",
      },
    ],
    facts: facts("석기, 유광 유약", "지름 26cm, 높이 2.5cm"),
  },
  {
    id: "check-blanket",
    name: "큰 체크 담요",
    category: "fabric",
    price: 149000,
    description: "파랑과 흰색을 큰 격자로 짠 양모 담요입니다.",
    note: "폭 130cm, 길이 180cm입니다. 침대 발치에 펼치거나 반으로 접어 무릎 담요로 쓸 수 있습니다.",
    images: ["check-blanket.webp", "check-blanket-close.webp"],
    scenes: [
      {
        image: "life-blanket.webp",
        title: "침대에 걸치는 폭",
        text: "긴 쪽을 침대 폭에 맞춰 놓으면 180cm까지 덮을 수 있습니다.",
      },
    ],
    facts: facts("양모", "130 × 180cm"),
  },
  {
    id: "tray-side-table",
    name: "쟁반 협탁",
    category: "furniture",
    price: 178000,
    description: "윗면을 얕게 파고 가장자리를 높인 체리목 협탁입니다.",
    note: "높이는 42cm입니다. 매트리스 윗면까지 높이와 비교하면 누웠을 때 손이 닿을 위치를 가늠할 수 있습니다.",
    images: ["tray-side-table.webp", "tray-side-table-close.webp"],
    scenes: [
      {
        image: "life-lamp.webp",
        title: "작은 소지품 자리",
        text: "가로세로 40cm인 상판에 램프를 놓고 테두리 안쪽에 안경과 반지를 둘 수 있습니다.",
      },
    ],
    facts: facts("체리목, 식물성 오일", "40 × 40 × 42cm"),
  },
  {
    id: "linen-runner",
    name: "리넨 러너",
    category: "table",
    price: 56000,
    description: "양 끝에 파란 띠를 짜 넣은 폭 42cm의 리넨 러너입니다.",
    note: "길이는 170cm입니다. 식탁 양끝으로 늘어뜨릴 길이는 러너 길이에서 식탁 길이를 뺀 뒤 반으로 나누면 됩니다.",
    images: ["linen-runner.webp", "linen-runner-close.webp"],
    scenes: [
      {
        image: "life-plates.webp",
        title: "식탁 가운데 한 줄",
        text: "접시는 양옆에 두고 러너 위에 물병과 함께 먹을 음식을 놓을 수 있습니다.",
      },
    ],
    facts: facts("리넨", "42 × 170cm"),
  },
  {
    id: "paper-basket",
    name: "종이끈 바구니",
    category: "small",
    price: 72000,
    description: "종이끈을 엮고 입구에 파란 띠를 두른 바구니입니다.",
    note: "지름과 높이가 모두 32cm입니다. 책상 옆에 두고 도면이나 포스터를 말아 세울 수 있습니다.",
    images: ["paper-basket.webp", "paper-basket-close.webp"],
    scenes: [
      {
        image: "life-draw.webp",
        title: "책상 아래 수납",
        text: "긴 종이를 세워 보관할 때는 종이가 바구니 위로 나오는 높이까지 감안해 보세요.",
      },
    ],
    facts: facts("종이끈", "지름 32cm, 높이 32cm"),
  },
  {
    id: "pen-tray",
    name: "펜 트레이",
    category: "small",
    price: 78000,
    description: "체리목 한 덩이를 길게 파서 만든 필기구 정리함입니다.",
    note: "연필과 지우개, 작은 소품을 나눠 담을 수 있도록 세 칸으로 구성했습니다.",
    images: ["pen-tray.webp", "pen-tray-close.webp"],
    scenes: [
      {
        image: "life-pencil.webp",
        title: "책상 뒤쪽 10cm",
        text: "폭 72cm, 깊이 10cm입니다. 각 칸 끝을 둥글게 파서 연필 아래로 손가락을 넣을 수 있습니다.",
      },
    ],
    facts: facts("체리목, 식물성 오일", "72 × 10 × 2.5cm"),
  },
];

/** 홈 가운데에 놓는 넓은 사진. 넣으면 상품 아래에 나온다. */
export const banners: {
  image: string;
  mobileImage?: string;
  color: string;
  title: string;
  text: string;
  href: string;
}[] = [];

export const about = {
  title: "방에 맞는 가구를 고르는 법",
  text: "바닥에 앉아 쓰던 탁자에 의자를 더하려면 러그는 얼마나 커야 할까요? 엘름로우에서는 방을 위에서 본 사진과 가구 치수를 함께 비교할 수 있습니다.\n\n거실의 로우 테이블은 폭이 120cm입니다. 탁자 옆에 폭 72cm의 라운드백 체어를 놓는다면 의자를 빼고 앉을 자리도 남겨 두세요. 방마다 고른 상품의 합계는 사진 아래에서, 배송비를 포함한 총액은 장바구니에서 확인할 수 있습니다.",
  images: ["life-prints.webp", "life-cup.webp"],
  links: [],
};

export const sections: { title: string; image?: string; items: string[] }[] = [
  {
    title: "바닥에 가까운 것부터",
    image: "life-rug.webp",
    items: ["field-rug", "low-table", "stripe-cushion", "round-chair"],
  },
  {
    title: "십만 원 아래",
    image: "life-plates.webp",
    items: ["rim-plate", "linen-runner", "enamel-jug", "pen-tray"],
  },
];

export const detailNotice = "";
