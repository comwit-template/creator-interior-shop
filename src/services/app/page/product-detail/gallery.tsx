"use client";
import { Children, useState, type ReactNode } from "react";
import type { ImageAsset } from "@/lib/image";

/** 넓은 화면에서는 첫 장을 크게, 나머지를 두 장씩 놓는다. 휴대폰에서는 옆으로 넘기며 몇 번째인지 보여 준다. */
export function Gallery({
  name,
  images,
  children,
}: {
  name: string;
  images: ImageAsset[];
  /** 상품 사진 뒤에 붙는 칸. */
  children?: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const count = images.length + Children.count(children);
  return (
    <div className="el-gallery">
      <div
        className="shop-gallery"
        onScroll={({ currentTarget: rail }) =>
          setIndex(Math.round(rail.scrollLeft / rail.clientWidth))
        }
      >
        {images.map((image, i) => (
          <img
            key={image.url}
            src={image.url}
            width={image.width}
            height={image.height}
            alt={`${name} ${i + 1}`}
            loading={i === 0 ? "eager" : "lazy"}
          />
        ))}
        {children}
      </div>
      {count > 1 && (
        <p aria-hidden="true">
          {index + 1} / {count}
        </p>
      )}
    </div>
  );
}
