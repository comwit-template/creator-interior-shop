import { keepPreviousData, model, query } from "@comwit/state";
import { emptyPage } from "@/lib/commerce";
import { adminRooms, type SavedRoom } from "@/services/admin/api/rooms";
import type { Pageable } from "@/server/repository/types";
import type { ListArgs, RoomDraft, RoomsState } from "./types";
export const freshDraft = (): RoomDraft => ({
  slug: "",
  title: "",
  summary: "",
  status: "draft",
  position: 0,
  cover: null,
  spots: [],
  photos: [],
});
export const rooms = model<RoomsState>({
  list: query<Pageable<SavedRoom>, ListArgs>({
    initialData: emptyPage<SavedRoom>(),
    queryFn: (args) => adminRooms.findAll(args.filter, args.pageable),
    placeholderData: keepPreviousData,
  }),
  filter: { search: "", status: "" },
  page: 1,
  draft: freshDraft(),
  editorOpen: false,
  isSaving: false,
  error: null,
});
