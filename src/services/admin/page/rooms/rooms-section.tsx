"use client";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/lib/components/ui/button";
import { AdminPage, AdminPageHeader } from "@/services/admin/_components";
import {
  CommerceTable,
  CommerceToolbar,
  FilterSelect,
  IconAction,
  NumberValue,
  StatusBadge,
  type ListQuery,
} from "@/services/admin/_components/commerce";
import type { ListFilter, SavedRoom } from "@/services/admin/state/rooms";

export type RoomsSectionProps = {
  query: ListQuery<SavedRoom>;
  filter: ListFilter;
  busy?: boolean;
  onFilter(filter: Partial<ListFilter>): void;
  onPage(page: number): void;
  onRefresh(): void;
  onCreate(): void;
  onEdit(room: SavedRoom): void;
  onRemove(room: SavedRoom): void;
};

export function RoomsSection(props: RoomsSectionProps) {
  const columns: ColumnDef<SavedRoom>[] = [
    {
      accessorKey: "position",
      header: "순서",
      cell: ({ row }) => <NumberValue>{row.original.position}</NumberValue>,
    },
    {
      accessorKey: "title",
      header: "방",
      cell: ({ row: { original: room } }) => (
        <div className="flex items-center gap-3">
          <img
            className="h-12 w-24 object-cover"
            src={room.cover.thumb ?? room.cover.url}
            width={room.cover.width}
            height={room.cover.height}
            alt=""
          />
          <p className="max-w-72 truncate font-medium">{room.title}</p>
        </div>
      ),
    },
    {
      id: "goods",
      header: "놓인 상품",
      cell: ({ row }) => `${row.original.spots.length}개`,
    },
    {
      id: "phone",
      header: "휴대폰 사진",
      cell: ({ row }) => (row.original.phoneCover ? "있음" : "가로 사진 사용"),
    },
    {
      accessorKey: "status",
      header: "상태",
      cell: ({ row }) => (
        <StatusBadge
          status={row.original.status}
          label={row.original.status === "active" ? "공개" : "초안"}
        />
      ),
    },
    {
      id: "actions",
      header: "관리",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <IconAction
            icon={Pencil}
            label={`${row.original.title} 수정`}
            onClick={() => props.onEdit(row.original)}
            disabled={props.busy}
          />
          <IconAction
            icon={Trash2}
            label={`${row.original.title} 지우기`}
            onClick={() => props.onRemove(row.original)}
            disabled={props.busy}
          />
        </div>
      ),
    },
  ];
  return (
    <AdminPage width="6xl">
      <AdminPageHeader
        title="방"
        action={
          <Button onClick={props.onCreate}>
            <Plus className="size-4" aria-hidden="true" />방 등록
          </Button>
        }
      />
      <CommerceTable
        query={props.query}
        columns={columns}
        onPageChange={props.onPage}
        toolbar={
          <CommerceToolbar
            search={props.filter.search}
            onSearch={(search) => props.onFilter({ search })}
            onRefresh={props.onRefresh}
          >
            <FilterSelect
              value={props.filter.status}
              onChange={(status) => props.onFilter({ status })}
              options={[
                { value: "active", label: "공개" },
                { value: "draft", label: "초안" },
              ]}
            />
          </CommerceToolbar>
        }
      />
    </AdminPage>
  );
}
