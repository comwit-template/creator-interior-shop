import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { sampleData } from "@/lib/sample-shop";
import { emptyStorefront, type StorefrontView } from "@/lib/storefront";
const state = vi.hoisted(() => ({
  home: null as StorefrontView | null,
  rooms: [] as unknown[],
}));
vi.mock("@/services/app/state/catalog", () => ({
  useCatalog: (select: (state: unknown) => unknown) =>
    select({ home: { suspend: () => ({ data: state.home }) } }),
}));
vi.mock("@/services/app/state/rooms", () => ({
  ROOMS_FIRST: { page: 1, limit: 12 },
  useRooms: (select: (state: unknown) => unknown) =>
    select({
      list: { suspend: () => ({ data: { items: state.rooms } }) },
      pointed: null,
      actions: {},
    }),
}));
vi.mock("@/services/app/state/cart", () => ({
  useCart: (select: (state: unknown) => unknown) =>
    select({ cart: { load: () => ({ data: null }) }, actions: {} }),
}));
vi.mock("@/services/app/state/user", () => ({
  useUser: (select: (state: unknown) => unknown) =>
    select({ me: { data: { id: "visitor" } } }),
}));
import { HomeContent } from "@/services/app/page/home/content";

const category = { id: "c", name: "Category", slug: "c", image: null };
const render = () =>
  renderToStaticMarkup(
    createElement(HomeContent, {
      newArrivals: createElement("div", { "data-testid": "products" }),
    }),
  );

it("puts the rooms first with the goods of the first room, then the products", () => {
  state.home = { ...sampleData.home, categories: [category] };
  state.rooms = sampleData.rooms;
  const html = render();
  const [first] = sampleData.rooms;
  expect(html.indexOf('class="el-home"')).toBeLessThan(
    html.indexOf('data-testid="products"'),
  );
  // 첫 응답에 방마다 사진이 있고, 첫 방의 물건과 전체 값이 함께 나온다.
  for (const room of sampleData.rooms) {
    expect(html).toContain(`src="${room.cover.url}"`);
    expect(html).toContain(`srcSet="${room.phoneCover?.url}"`);
  }
  const [shelf] = html.slice(html.indexOf('class="el-shelf"')).split("</ul>");
  const shown = [...shelf.matchAll(/href="\/products\/([^"]+)"/g)];
  expect([...new Set(shown.map((match) => match[1]))]).toEqual(
    first.goods.map((good) => good.id),
  );
  expect(html).toContain(`${first.title} ${first.goods.length}종 각 1개`);
});

it("leaves out the rooms, banners and introduction when there is nothing to show", () => {
  state.home = {
    ...emptyStorefront(),
    name: "Shop",
    collections: [],
    categories: [],
  };
  state.rooms = [];
  const html = render();
  expect(html).not.toContain("el-home");
  expect(html).not.toContain("el-banner");
  expect(html).not.toContain("el-about");
  expect(html).not.toContain("<img");
  expect(html).toContain('data-testid="products"');
});
