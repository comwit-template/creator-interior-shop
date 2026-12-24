import type { AdminRoomsAPI } from "@/services/admin/api/rooms";
import { list, mockApi } from "../runtime";
export const adminRooms = {
  findAll: mockApi<AdminRoomsAPI["findAll"]>((db, filter, page) =>
    list(db.rooms, filter, page),
  ),
  save: mockApi<AdminRoomsAPI["save"]>((db, input) => {
    const id = input.id ?? crypto.randomUUID();
    const room = { ...input, id };
    db.rooms = db.rooms.some((item) => item.id === id)
      ? db.rooms.map((item) => (item.id === id ? room : item))
      : [...db.rooms, room];
    return id;
  }),
  remove: mockApi<AdminRoomsAPI["remove"]>((db, id) => {
    db.rooms = db.rooms.filter((room) => room.id !== id);
  }),
} satisfies AdminRoomsAPI;
