"use client";
import { useAdminRooms } from "@/services/admin/state/rooms";
import { RoomEditor } from "./room-editor";
import { RoomsSection } from "./rooms-section";

export default function RoomsPage() {
  const state = useAdminRooms((s) => ({
    list: s.list.load({
      filter: s.filter,
      pageable: { page: s.page, limit: 20 },
    }),
    filter: s.filter,
    draft: s.draft,
    editorOpen: s.editorOpen,
    isSaving: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  return (
    <>
      <RoomsSection
        query={state.list}
        filter={state.filter}
        busy={state.isSaving}
        onFilter={state.actions.setFilter}
        onPage={state.actions.setPage}
        onRefresh={() => void state.actions.refresh()}
        onCreate={state.actions.openNew}
        onEdit={state.actions.edit}
        onRemove={(room) => void state.actions.remove(room)}
      />
      <RoomEditor
        open={state.editorOpen}
        draft={state.draft}
        busy={state.isSaving}
        error={state.error}
        onChange={state.actions.setDraft}
        onSave={() => void state.actions.save()}
        onClose={state.actions.close}
      />
    </>
  );
}
