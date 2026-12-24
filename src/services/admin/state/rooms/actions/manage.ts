import { action } from "@comwit/state";
import { mutate } from "@/lib/commerce-state";
import { popup } from "@/lib/popup";
import { adminRooms } from "@/services/admin/api/rooms";
import { freshDraft, rooms } from "../model";
import type {
  ListFilter,
  RoomDraft,
  RoomsActions,
  SavedRoom,
} from "../types";
export const manageActions = action<RoomsActions>(({ state }) => {
  class ManageActions {
    private model = state(rooms);
    setFilter(filter: Partial<ListFilter>) {
      this.model.filter = { ...this.model.filter, ...filter };
      this.model.page = 1;
    }
    setPage(page: number) {
      this.model.page = page;
    }
    async refresh() {
      await this.model.list.refetch();
    }
    openNew() {
      this.model.draft = {
        ...freshDraft(),
        position: this.model.list.data.total,
      };
      this.model.error = null;
      this.model.editorOpen = true;
    }
    edit(room: SavedRoom) {
      this.model.draft = room;
      this.model.error = null;
      this.model.editorOpen = true;
    }
    close() {
      if (!this.model.isSaving) this.model.editorOpen = false;
    }
    setDraft(draft: RoomDraft) {
      this.model.draft = draft;
    }
    async save() {
      await mutate(
        this.model,
        async () => {
          const { cover, ...draft } = this.model.draft;
          if (!cover) throw new Error("방 사진을 올려주세요.");
          await adminRooms.save({ ...draft, cover });
          this.model.editorOpen = false;
          await this.refresh();
        },
        "방을 저장했습니다.",
      );
    }
    async remove(room: SavedRoom) {
      if (
        !(await popup.confirm({
          title: `${room.title}을(를) 지울까요?`,
          description: "상품과 주문은 그대로 남습니다.",
        }))
      )
        return;
      await mutate(
        this.model,
        async () => {
          await adminRooms.remove(room.id);
          await this.refresh();
        },
        "방을 지웠습니다.",
      );
    }
  }
  return new ManageActions();
});
