"use client";
import { useRef } from "react";
import { Button } from "@/lib/components/ui/button";
import type { ImageAsset } from "@/lib/image";
import type { RoomDraft } from "@/services/admin/state/rooms";

type Spot = RoomDraft["spots"][number];
export type SpotAxis = readonly ["x", "y"] | readonly ["phoneX", "phoneY"];

/** 0~100 안에서 소수 첫째 자리까지. */
const clean = (value: number) =>
  Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;

/**
 * 사진 위에서 자리를 정한다. 사진을 누르면 고른 상품이 그 자리로 가고, 번호를 끌거나 방향키로 옮길 수도 있다.
 */
export function SpotBoard({
  label,
  image,
  axis: [across, down],
  spots,
  names,
  current,
  onCurrent,
  onMove,
}: {
  label: string;
  image: ImageAsset;
  axis: SpotAxis;
  spots: Spot[];
  names: ReadonlyMap<string, string>;
  current: number;
  onCurrent(index: number): void;
  onMove(index: number, patch: Partial<Spot>): void;
}) {
  const board = useRef<HTMLDivElement>(null);
  const place = (index: number, clientX: number, clientY: number) => {
    const box = board.current?.getBoundingClientRect();
    if (!box) return;
    onMove(index, {
      [across]: clean(((clientX - box.left) / box.width) * 100),
      [down]: clean(((clientY - box.top) / box.height) * 100),
    });
  };
  return (
    <div
      ref={board}
      role="group"
      aria-label={label}
      className="relative w-full cursor-crosshair select-none"
      onClick={(event) => {
        if (spots[current]) place(current, event.clientX, event.clientY);
      }}
    >
      <img
        src={image.url}
        width={image.width}
        height={image.height}
        alt=""
        draggable={false}
        className="block h-auto w-full"
      />
      {spots.map((spot, index) => (
        <Button
          key={spot.productId}
          type="button"
          variant="plain"
          size="none"
          aria-label={`${names.get(spot.productId) ?? `${index + 1}번 상품`} 자리`}
          aria-pressed={index === current}
          className="absolute -ml-3.5 -mt-3.5 size-7 touch-none rounded-full border-2 border-white bg-foreground text-caption font-semibold text-background shadow-md aria-pressed:bg-primary aria-pressed:ring-2 aria-pressed:ring-primary"
          style={{ left: `${spot[across]}%`, top: `${spot[down]}%` }}
          onClick={(event) => {
            event.stopPropagation();
            onCurrent(index);
          }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            onCurrent(index);
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              place(index, event.clientX, event.clientY);
          }}
          onKeyDown={(event) => {
            const step = {
              ArrowLeft: [-0.5, 0],
              ArrowRight: [0.5, 0],
              ArrowUp: [0, -0.5],
              ArrowDown: [0, 0.5],
            }[event.key];
            if (!step) return;
            event.preventDefault();
            onMove(index, {
              [across]: clean(spot[across] + step[0]),
              [down]: clean(spot[down] + step[1]),
            });
          }}
        >
          {index + 1}
        </Button>
      ))}
    </div>
  );
}
