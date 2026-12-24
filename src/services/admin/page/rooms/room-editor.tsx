"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/lib/components/ui/dialog";
import { Input } from "@/lib/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/lib/components/ui/select";
import { TextField } from "@/lib/components/ui/text-field";
import { ImageField } from "@/services/admin/_components";
import { ProductPicker } from "@/services/admin/page/settings/product-picker";
import { useAdminCatalog } from "@/services/admin/state/catalog";
import type { RoomDraft } from "@/services/admin/state/rooms";
import { SpotBoard } from "./spot-board";

export function RoomEditor({
  open,
  draft,
  busy,
  error,
  onChange,
  onSave,
  onClose,
}: {
  open: boolean;
  draft: RoomDraft;
  busy: boolean;
  error: string | null;
  onChange(draft: RoomDraft): void;
  onSave(): void;
  onClose(): void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{draft.id ? "방 수정" : "방 등록"}</DialogTitle>
          <DialogDescription className="sr-only">
            방 사진을 올리고 사진 위에서 파는 물건의 자리를 정하세요.
          </DialogDescription>
        </DialogHeader>
        <Form
          key={draft.id ?? "new"}
          draft={draft}
          busy={busy}
          error={error}
          onChange={onChange}
          onSave={onSave}
        />
      </DialogContent>
    </Dialog>
  );
}

function Form({
  draft,
  busy,
  error,
  onChange,
  onSave,
}: {
  draft: RoomDraft;
  busy: boolean;
  error: string | null;
  onChange(draft: RoomDraft): void;
  onSave(): void;
}) {
  const [picking, setPicking] = useState(!draft.spots.length);
  const [current, setCurrent] = useState(0);
  const catalog = useAdminCatalog((s) =>
    s.list.load({ filter: s.filter, pageable: { page: s.page, limit: 20 } }),
  );
  // 목록을 넘기거나 검색해도 앞에서 본 이름을 잃지 않게 모아 둔다.
  const [seen, setSeen] = useState<ReadonlyMap<string, string>>(new Map());
  const fresh = catalog.data.items.filter(({ id }) => !seen.has(id));
  if (fresh.length)
    setSeen(new Map([...seen, ...fresh.map((p) => [p.id, p.name] as const)]));
  const update = (patch: Partial<RoomDraft>) =>
    onChange({ ...draft, ...patch });
  const move = (index: number, patch: Partial<RoomDraft["spots"][number]>) =>
    update({
      spots: draft.spots.map((spot, i) =>
        i === index ? { ...spot, ...patch } : spot,
      ),
    });
  const board = { spots: draft.spots, names: seen, current, onMove: move };
  return (
    <form
      className="space-y-8"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <TextField label="방 이름" required>
          <Input
            value={draft.title}
            maxLength={20}
            required
            onChange={(event) => update({ title: event.target.value })}
          />
        </TextField>
        <TextField
          label="방 주소"
          helperText="영문 소문자, 숫자, 하이픈"
          required
        >
          <Input
            value={draft.slug}
            required
            onChange={(event) => update({ slug: event.target.value })}
          />
        </TextField>
        <TextField label="한 줄 소개" className="col-span-2">
          <Input
            value={draft.summary}
            maxLength={160}
            onChange={(event) => update({ summary: event.target.value })}
          />
        </TextField>
        <TextField
          label="순서"
          helperText="작은 수가 먼저 나옵니다. 홈 첫 화면도 이 순서로 넘어갑니다."
        >
          <Input
            type="number"
            min={0}
            max={9999}
            value={draft.position}
            onChange={(event) =>
              update({ position: Number(event.target.value) })
            }
          />
        </TextField>
        <TextField label="상태">
          <Select
            value={draft.status}
            onValueChange={(value) =>
              update({ status: value as RoomDraft["status"] })
            }
          >
            <SelectTrigger className="w-full" aria-label="상태">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">초안</SelectItem>
              <SelectItem value="active">공개</SelectItem>
            </SelectContent>
          </Select>
        </TextField>
      </div>

      <section className="space-y-4">
        <h3 className="text-title-md">방 사진과 물건 자리</h3>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <ImageField
            label={draft.cover ? "가로 사진 바꾸기" : "가로 사진"}
            helperText="천장에서 똑바로 내려다본 2:1 사진입니다."
            onImage={(cover) => update({ cover })}
          />
          <ImageField
            label={draft.phoneCover ? "휴대폰 사진 바꾸기" : "휴대폰 사진"}
            helperText="같은 방을 찍은 4:5 세로 사진입니다. 비우면 가로 사진을 씁니다."
            onImage={(phoneCover) => update({ phoneCover })}
          />
          {draft.phoneCover && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="sm:col-start-2 sm:justify-self-start"
              onClick={() => update({ phoneCover: undefined })}
            >
              휴대폰 사진 제거
            </Button>
          )}
        </div>
        {draft.spots.length > 0 && (
          <ol className="flex flex-wrap gap-2">
            {draft.spots.map((spot, index) => (
              <li key={spot.productId} className="flex items-center">
                <Button
                  type="button"
                  size="sm"
                  variant={index === current ? "default" : "outline"}
                  aria-pressed={index === current}
                  onClick={() => setCurrent(index)}
                >
                  {index + 1}. {seen.get(spot.productId) ?? "상품"}
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label={`${seen.get(spot.productId) ?? `${index + 1}번 상품`} 자리 지우기`}
                  onClick={() => {
                    setCurrent(0);
                    update({
                      spots: draft.spots.filter((_, i) => i !== index),
                    });
                  }}
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ol>
        )}
        {draft.cover && draft.spots.length > 0 && (
          <>
            <p className="text-body-sm text-soft-foreground">
              상품을 고르고 사진에서 그 물건을 누르세요. 번호를 끌어 옮겨도
              됩니다.
            </p>
            <div className="grid items-start gap-3 sm:grid-cols-[5fr_2fr]">
              <SpotBoard
                {...board}
                label="가로 사진의 자리"
                image={draft.cover}
                axis={["x", "y"]}
                onCurrent={setCurrent}
              />
              {draft.phoneCover && (
                <SpotBoard
                  {...board}
                  label="휴대폰 사진의 자리"
                  image={draft.phoneCover}
                  axis={["phoneX", "phoneY"]}
                  onCurrent={setCurrent}
                />
              )}
            </div>
          </>
        )}
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-expanded={picking}
          onClick={() => setPicking(!picking)}
        >
          이 방의 상품 {draft.spots.length}개
        </Button>
        {picking && (
          <ProductPicker
            title={draft.title || "이 방"}
            limit={20}
            selected={draft.spots.map((spot) => spot.productId)}
            onChange={(productIds) => {
              const old = new Map(
                draft.spots.map((spot) => [spot.productId, spot]),
              );
              setCurrent(
                productIds.length > draft.spots.length
                  ? productIds.length - 1
                  : 0,
              );
              update({
                spots: productIds.map(
                  (productId) =>
                    old.get(productId) ?? {
                      productId,
                      x: 50,
                      y: 50,
                      phoneX: 50,
                      phoneY: 50,
                    },
                ),
              });
            }}
          />
        )}
      </section>

      <section className="space-y-4">
        <h3 className="text-title-md">이 방에서 지내는 모습</h3>
        <div className="flex flex-wrap items-end gap-3">
          {draft.photos.map((photo, index) => (
            <div key={photo.url} className="space-y-1">
              <img
                src={photo.thumb ?? photo.url}
                width={photo.width}
                height={photo.height}
                alt={`생활 사진 ${index + 1}`}
                className="h-36 w-auto"
              />
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  update({
                    photos: draft.photos.filter((_, i) => i !== index),
                  })
                }
              >
                사진 제거
              </Button>
            </div>
          ))}
          <ImageField
            label="생활 사진"
            helperText="4:5 세로 사진 여섯 장까지 나옵니다."
            disabled={draft.photos.length >= 6}
            onImage={(photo) => update({ photos: [...draft.photos, photo] })}
          />
        </div>
      </section>
      {error ? <Alert tone="destructive">{error}</Alert> : null}
      <DialogFooter>
        <Button type="submit" disabled={busy}>
          <Plus className="size-4" aria-hidden="true" />방 저장
        </Button>
      </DialogFooter>
    </form>
  );
}
