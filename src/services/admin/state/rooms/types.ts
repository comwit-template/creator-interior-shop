import type { Query } from "@comwit/state";
import type { PageRequest, Pageable } from "@/server/repository/types";
import type { ImageAsset } from "@/lib/image";
import type {
  ListFilter,
  RoomInput,
  SavedRoom,
} from "@/services/admin/api/rooms";
export type { ListFilter, RoomInput, SavedRoom };
/** 사진을 고르기 전에는 표지가 비어 있다. 저장할 때 검사한다. */
export type RoomDraft = Omit<RoomInput, "cover"> & {
  cover: ImageAsset | null;
};
export type ListArgs = { filter: ListFilter; pageable: PageRequest };
export type RoomsState = {
  list: Query<Pageable<SavedRoom>, ListArgs>;
  filter: ListFilter;
  page: number;
  draft: RoomDraft;
  editorOpen: boolean;
  isSaving: boolean;
  error: string | null;
};
export type RoomsActions = {
  setFilter(filter: Partial<ListFilter>): void;
  setPage(page: number): void;
  refresh(): Promise<void>;
  openNew(): void;
  edit(room: SavedRoom): void;
  close(): void;
  setDraft(draft: RoomDraft): void;
  save(): Promise<void>;
  remove(room: SavedRoom): Promise<void>;
};
