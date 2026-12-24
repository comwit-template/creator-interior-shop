import { action } from "@comwit/state";
import { rooms } from "../model";
import type { RoomsActions } from "../types";
export const pointActions = action<RoomsActions>(({ state }) => {
  class PointActions {
    private model = state(rooms);
    point(productId: string | null) {
      this.model.pointed = productId;
    }
  }
  return new PointActions();
});
