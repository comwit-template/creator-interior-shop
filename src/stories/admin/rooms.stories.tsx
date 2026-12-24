/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import RoomsPage from "@/services/admin/page/rooms";
import { adminRoutes } from "@/lib/admin-routes";
import { adminRooms } from "../mocks/admin-api/rooms";
import { sampleStore } from "../fixtures";
import { adminPageDecorators, adminPageParameters } from "./preview";

const meta = {
  id: "admin-rooms",
  title: "어드민/방",
  component: RoomsPage,
  decorators: adminPageDecorators,
  parameters: {
    ...adminPageParameters(adminRoutes.rooms),
    apiMock: { data: sampleStore },
  },
  tags: ["!autodocs"],
} satisfies Meta<typeof RoomsPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "목록" };
export const Edit: Story = {
  name: "사진 위에서 자리 옮기기",
  play: async ({ canvasElement }) => {
    const [room] = sampleStore.rooms;
    const [spot, ...rest] = room.spots;
    const good = sampleStore.products.find(({ id }) => id === spot.productId)!;
    await userEvent.click(
      await within(canvasElement).findByRole("button", {
        name: `${room.title} 수정`,
      }),
    );
    const dialog = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog"),
    );
    const board = within(
      await dialog.findByRole("group", { name: "가로 사진의 자리" }),
    );
    const marker = await board.findByRole("button", {
      name: `${good.name} 자리`,
    });
    marker.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await userEvent.click(dialog.getByRole("button", { name: "방 저장" }));
    await waitFor(() =>
      expect(adminRooms.save).toHaveBeenCalledWith(
        expect.objectContaining({
          id: room.id,
          spots: [{ ...spot, x: spot.x + 1 }, ...rest],
        }),
      ),
    );
  },
};
export const Empty: Story = {
  name: "없음",
  parameters: { apiMock: { mode: "empty" } },
};
