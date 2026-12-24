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
  /** 직접 써 본 말. 상세에서 이름 가까이에 나온다. */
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
const TO_FILL = "판매자가 적을 자리예요";
const facts = (material: string, size?: string) =>
  [
    ["소재", material],
    ...(size ? ([["크기", size]] as [string, string][]) : []),
    ["제조국", TO_FILL],
    ["관리 방법", TO_FILL],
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
    description: "등이 반 바퀴 돌아 옆으로 기대앉기 좋은 낮은 의자예요.",
    note: "소파를 치우고 이 의자 하나를 뒀어요. 다리를 올리고 옆으로 앉아 책 볼 때 제일 편해요.",
    images: ["round-chair.webp", "round-chair-close.webp"],
    scenes: [
      {
        image: "life-read.webp",
        title: "바닥에 앉아도 등받이",
        text: "좌판이 낮아서 러그에 앉아 기대기도 좋아요.",
      },
    ],
    facts: facts("면 부클레, 체리목", "72 × 70 × 66cm"),
  },
  {
    id: "field-rug",
    name: "필드 러그",
    category: "fabric",
    price: [328000, 456000],
    description: "짙은 파랑에 흰 선 하나를 두른 평직 양모 러그예요.",
    note: "털이 짧아서 의자를 끌어도 안 걸리고, 청소기가 그냥 지나가요. 처음 며칠은 양모 냄새가 조금 났어요.",
    images: ["field-rug.webp", "field-rug-close.webp"],
    options: [{ name: "크기", values: ["170 × 240cm", "200 × 300cm"] }],
    scenes: [
      {
        image: "life-rug.webp",
        title: "바닥이 먼저예요",
        text: "가구보다 러그를 먼저 펴면 어디에 뭘 놓을지 정하기 쉬워요.",
      },
    ],
    facts: facts("양모, 면 술"),
    table: {
      title: "어느 크기가 맞을까요",
      columns: ["", "낮은 탁자", "의자"],
      rows: [
        ["170 × 240cm", "120cm까지", "앞쪽만"],
        ["200 × 300cm", "150cm까지", "통째로"],
      ],
    },
  },
  {
    id: "blue-stool",
    name: "키친 스툴",
    category: "furniture",
    price: 138000,
    description: "앉는 자리만 칠하고 다리는 체리목 그대로 둔 둥근 스툴이에요.",
    note: "재료 다듬을 때 앉고, 높은 데 물건 꺼낼 때 밟고, 밤에는 침대 옆에 가 있어요.",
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
        title: "식탁에 하나, 벽에 하나",
        text: "등받이가 없어서 식탁 밑으로 쏙 들어가요.",
      },
    ],
    facts: facts("체리목, 유광 도장", "지름 32cm, 높이 40cm"),
  },
  {
    id: "opal-lamp",
    name: "오팔 램프",
    category: "small",
    price: 126000,
    description: "유리공을 체리목 고리에 올려 둔 작은 등이에요.",
    note: "잠들기 전에만 켜요. 눈이 안 부셔서 옆에서 자는 사람이 있어도 괜찮아요.",
    images: ["opal-lamp.webp", "opal-lamp-close.webp"],
    scenes: [
      {
        image: "life-lamp.webp",
        title: "해가 지면 하나만",
        text: "천장 등을 끄고 이것만 켜면 방이 조용해져요.",
      },
    ],
    facts: facts("오팔 유리, 체리목", "지름 16cm, 높이 20cm"),
  },
  {
    id: "low-table",
    name: "로우 테이블",
    category: "furniture",
    price: 468000,
    description: "네 모서리가 크고 둥근 두툼한 체리목 탁자예요.",
    note: "모서리에 정강이를 부딪혀도 안 아파요. 물컵 자국은 오일을 한 번 먹이니 없어졌어요.",
    images: ["low-table.webp", "low-table-close.webp"],
    scenes: [
      {
        image: "life-cup.webp",
        title: "앉은 눈높이에 맞게",
        text: "바닥에 앉아 노트북을 펴도 어깨가 올라가지 않아요.",
      },
    ],
    facts: facts("체리목, 식물성 오일", "120 × 84 × 32cm"),
  },
  {
    id: "enamel-jug",
    name: "에나멜 저그",
    category: "table",
    price: 64000,
    sponsor: "광고 · 제품을 받았어요",
    description: "안은 희고 겉은 파란, 곧은 물병이에요.",
    note: "물병으로 받았는데 요즘은 꽃이 더 자주 꽂혀 있어요. 가득 채우면 꽤 묵직해요.",
    images: ["enamel-jug.webp", "enamel-jug-close.webp"],
    scenes: [
      {
        image: "life-pour.webp",
        title: "흘리지 않고 끝나요",
        text: "주둥이가 좁아 물줄기가 가늘게 나와요.",
      },
    ],
    facts: facts("강철, 에나멜", "지름 14cm, 높이 20cm"),
  },
  {
    id: "stripe-cushion",
    name: "세 줄 쿠션",
    category: "fabric",
    price: 48000,
    description: "두꺼운 리넨에 파란 줄 셋을 짜 넣었어요.",
    note: "줄이 가로로 오게 두면 단정하고, 세로로 돌리면 의자가 높아 보여요.",
    images: ["stripe-cushion.webp", "stripe-cushion-close.webp"],
    scenes: [
      {
        image: "life-cushion.webp",
        title: "허리에 하나",
        text: "의자가 깊으면 등 뒤에 넣고, 바닥에 앉을 때는 깔고 앉아요.",
      },
    ],
    facts: facts("리넨, 솜 포함", "45 × 45cm"),
  },
  {
    id: "work-desk",
    name: "파란 상판 책상",
    category: "furniture",
    price: 720000,
    description: "연필이 부드럽게 나가는 리놀륨 상판에 체리목 테를 둘렀어요.",
    note: "마우스패드를 치웠어요. 상판이 차갑지 않아서 겨울에 팔을 올리기 좋아요.",
    images: ["work-desk.webp", "work-desk-close.webp"],
    scenes: [
      {
        image: "life-draw.webp",
        title: "종이를 다 펴고",
        text: "A3 두 장을 나란히 놓아도 컵 자리가 남아요.",
      },
    ],
    facts: facts("리놀륨, 체리목", "130 × 57 × 73cm"),
  },
  {
    id: "linen-duvet",
    name: "워시드 리넨 이불 커버",
    category: "fabric",
    price: [168000, 198000],
    description: "가장자리에만 파란 선을 넣은 흰 이불 커버예요.",
    note: "다리지 않아요. 빨아서 널어 두면 구겨진 그대로가 예뻐요.",
    images: ["linen-duvet.webp", "linen-duvet-close.webp"],
    options: [{ name: "크기", values: ["퀸 200 × 210cm", "킹 240 × 210cm"] }],
    scenes: [
      {
        image: "life-bed.webp",
        title: "털어서 덮으면 끝",
        text: "모서리 안쪽 끈으로 솜을 묶어 두면 밤새 밀리지 않아요.",
      },
    ],
    facts: facts("리넨 100%"),
  },
  {
    id: "canvas-chair",
    name: "캔버스 의자",
    category: "furniture",
    price: 286000,
    description: "두꺼운 면 캔버스를 팽팽하게 당겨 씌운 가벼운 의자예요.",
    note: "오래 앉으면 천이 몸에 맞게 조금 늘어나요. 그 뒤가 더 편했어요.",
    images: ["canvas-chair.webp", "canvas-chair-close.webp"],
    scenes: [
      {
        image: "life-draw.webp",
        title: "한 손으로 옮겨요",
        text: "가벼워서 책상에서 식탁으로 자주 데려가요.",
      },
    ],
    facts: facts("체리목, 면 캔버스", "49 × 50 × 78cm"),
  },
  {
    id: "rim-plate",
    name: "파란 선 접시",
    category: "table",
    price: 29000,
    description: "낮게 세운 테두리에 파란 선을 한 줄 둘렀어요.",
    note: "토스트부터 파스타까지 거의 이 접시예요. 네 장은 있어야 설거지를 미룰 수 있어요.",
    images: ["rim-plate.webp", "rim-plate-close.webp"],
    scenes: [
      {
        image: "life-plates.webp",
        title: "소스가 넘지 않게",
        text: "테두리가 서 있어서 국물이 조금 있는 음식도 담아요.",
      },
    ],
    facts: facts("석기, 유광 유약", "지름 26cm, 높이 2.5cm"),
  },
  {
    id: "check-blanket",
    name: "큰 체크 담요",
    category: "fabric",
    price: 149000,
    description: "손바닥보다 큰 네모를 파랑과 흰색으로 짠 양모 담요예요.",
    note: "침대에서 의자로, 의자에서 바닥으로 하루에 세 번은 자리를 옮겨요.",
    images: ["check-blanket.webp", "check-blanket-close.webp"],
    scenes: [
      {
        image: "life-blanket.webp",
        title: "발치에 접어 두기",
        text: "낮에는 접어 두고, 새벽에 추우면 끌어 올려요.",
      },
    ],
    facts: facts("양모", "130 × 180cm"),
  },
  {
    id: "tray-side-table",
    name: "쟁반 협탁",
    category: "furniture",
    price: 178000,
    description: "윗면을 쟁반처럼 파서 안경과 반지가 굴러떨어지지 않아요.",
    note: "자다가 손을 뻗어도 컵이 안 떨어져요. 테두리가 있다는 게 이렇게 좋은 줄 몰랐어요.",
    images: ["tray-side-table.webp", "tray-side-table-close.webp"],
    scenes: [
      {
        image: "life-lamp.webp",
        title: "등 하나, 책 한 권",
        text: "그 정도가 딱 들어가는 크기예요.",
      },
    ],
    facts: facts("체리목, 식물성 오일", "40 × 40 × 42cm"),
  },
  {
    id: "linen-runner",
    name: "리넨 러너",
    category: "table",
    price: 56000,
    description: "양 끝에 파란 띠를 짜 넣은 긴 천이에요.",
    note: "식탁보는 부담스러운데 이건 한 장 깔아 두기만 해도 상을 차린 것 같아요.",
    images: ["linen-runner.webp", "linen-runner-close.webp"],
    scenes: [
      {
        image: "life-plates.webp",
        title: "길게 한 줄",
        text: "접시를 러너 위에 줄 맞춰 놓으면 네 사람 자리가 돼요.",
      },
    ],
    facts: facts("리넨", "42 × 170cm"),
  },
  {
    id: "paper-basket",
    name: "종이끈 바구니",
    category: "small",
    price: 72000,
    description: "밝은 종이끈을 단단히 엮고 입구에 파란 띠를 둘렀어요.",
    note: "말아 둔 도면을 세워 넣어요. 가벼운데 넘어지지 않아요.",
    images: ["paper-basket.webp", "paper-basket-close.webp"],
    scenes: [
      {
        image: "life-draw.webp",
        title: "책상 옆자리",
        text: "종이든 빨래든, 바닥에 있던 것이 다 들어가요.",
      },
    ],
    facts: facts("종이끈", "지름 32cm, 높이 32cm"),
  },
  {
    id: "pen-tray",
    name: "펜 트레이",
    category: "small",
    price: 78000,
    description:
      "책상 뒤쪽에 길게 놓는 트레이예요. 체리목 한 덩이를 세 칸으로 파냈어요.",
    note: "칸이 셋이라 연필, 지우개, 나머지로 나눠요. 나머지 칸이 제일 빨리 차요.",
    images: ["pen-tray.webp", "pen-tray-close.webp"],
    scenes: [
      {
        image: "life-pencil.webp",
        title: "보지 않고 집어요",
        text: "칸 끝이 둥글어 손가락이 연필 밑으로 들어가요.",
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
  title: "우리 집을 천장에서 찍어요",
  text: "사다리에 올라가 방을 똑바로 내려다보면 가구가 놓인 자리와 크기가 그대로 보여요. 그 사진에 있는 물건만 팔아요. 전부 제가 이 집에서 쓰는 것들이에요.\n\n어떤 방이 마음에 들면 물건을 하나씩 눌러 보세요. 다 살 필요는 없어요. 집에 이미 있는 것과 어울릴 하나를 고르는 데 쓰셔도 좋아요.",
  images: ["life-ladder.webp", "life-prints.webp"],
  links: [
    { label: "인스타그램", url: "https://www.instagram.com/" },
    { label: "유튜브", url: "https://www.youtube.com/" },
  ],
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

export const detailNotice =
  "견본 상품이에요. 사진은 AI로 만들었고 가격, 크기, 재고는 예시예요. 실제 상품으로 바꿔 주세요.";
