/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Suspense } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import DetailLayout from "@/app/(app)/(detail)/layout";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { DetailScreen } from "@/lib/components/ui/app-screen";
import RoomDetail from "@/services/app/page/room-detail";
import Rooms from "@/services/app/page/rooms";
import { cart } from "../mocks/app-api/cart";
import { sampleStore } from "../fixtures";

const [room] = sampleStore.rooms;
const open = (roomId: string) => (
  <DetailLayout>
    <DetailScreen fallback="/rooms" title="방에서 담기">
      <Suspense fallback={<main className="el-room-page" aria-busy="true" />}>
        <RoomDetail roomId={roomId} />
      </Suspense>
    </DetailScreen>
  </DetailLayout>
);
const meta = {
  title: "쇼핑몰/방",
  parameters: {
    nextjs: { navigation: { pathname: "/rooms" } },
    apiMock: { data: sampleStore },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = {
  name: "목록",
  render: () => (
    <TopLevelLayout>
      <Rooms />
    </TopLevelLayout>
  ),
};
export const TakeAll: Story = {
  name: "모두 담으면 합계가 나온다",
  render: () => open(room.id),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const count = room.spots.length;
    await canvas.findByText(`${room.title} ${count}종 각 1개`);
    await userEvent.click(canvas.getByRole("button", { name: "모두 담기" }));
    await waitFor(() => expect(cart.setQuantity).toHaveBeenCalledTimes(count));
    await canvas.findByText(`${room.title}에서 담은 ${count}개`);
    await canvas.findByRole("link", { name: "장바구니 보기" });
  },
};
export const Missing: Story = {
  name: "없는 방",
  render: () => open("missing"),
};
