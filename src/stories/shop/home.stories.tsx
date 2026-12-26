/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Suspense } from "react";
import Home, {
  NewArrivals,
  NewArrivalsSkeleton,
} from "@/services/app/page/home";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { emptyStorefront } from "@/lib/storefront";
import { cart } from "../mocks/app-api/cart";
import { product, sampleStore } from "../fixtures";
const meta = {
  title: "쇼핑몰/홈",
  parameters: { nextjs: { navigation: { pathname: "/" } } },
  render: () => (
    <TopLevelLayout>
      <Home
        newArrivals={
          <Suspense fallback={<NewArrivalsSkeleton />}>
            <NewArrivals />
          </Suspense>
        }
      />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Sample: Story = {
  name: "견본 상점",
  parameters: { apiMock: { data: sampleStore } },
};
export const TakeFromRoom: Story = {
  name: "사진에서 선택한 뒤 장바구니에 담기",
  parameters: { apiMock: { data: sampleStore } },
  play: async ({ canvasElement }) => {
    const [room] = sampleStore.rooms;
    const [spot] = room.spots;
    const good = sampleStore.products.find(({ id }) => id === spot.productId)!;
    const home = within(
      await within(canvasElement).findByRole("region", { name: "방" }),
    );
    await userEvent.click(
      home.getAllByRole("button", { name: `${good.name} 정보 보기` })[0],
    );
    await expect(cart.setQuantity).not.toHaveBeenCalled();
    await userEvent.click(
      await home.findByRole("button", { name: `${good.name} 담기` }),
    );
    await waitFor(() =>
      expect(cart.setQuantity).toHaveBeenCalledWith(good.skus[0].id, 1),
    );
    await home.findByText(`${room.title}에서 담은 1개`);
    await expect(
      canvasElement.querySelector(".el-selection"),
    ).toHaveTextContent(good.name);
  },
};
export const ProductsOnly: Story = { name: "방 없음 · 실제 상품" };
export const ManagedCollection: Story = {
  name: "관리자 진열",
  parameters: {
    apiMock: {
      data: {
        storefront: {
          ...emptyStorefront(),
          collections: [
            { title: "관리자가 등록한 진열", productIds: [product.id] },
          ],
        },
      },
    },
  },
};
export const Empty: Story = {
  name: "등록 콘텐츠 없음",
  parameters: { apiMock: { mode: "empty" } },
};
export const Loading: Story = {
  name: "불러오는 중",
  parameters: { apiMock: { mode: "loading" } },
};
