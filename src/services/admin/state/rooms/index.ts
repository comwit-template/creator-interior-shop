"use client";
export * from "./types";
import { create } from "@comwit/state";
import { rooms } from "./model";
import { manageActions } from "./actions/manage";
import type { RoomsActions, RoomsState } from "./types";
export const useAdminRooms = create<RoomsState, RoomsActions>(rooms, {
  actions: [manageActions],
});
