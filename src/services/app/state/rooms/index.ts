"use client";
export * from "./types";
export { ROOMS_FIRST } from "./model";
import { create } from "@comwit/state";
import { pointActions } from "./actions/point";
import { rooms } from "./model";
import type { RoomsActions, RoomsState } from "./types";
export const useRooms = create<RoomsState, RoomsActions>(rooms, {
  actions: [pointActions],
});
