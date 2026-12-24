"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import type { StorefrontView } from "@/lib/storefront";
import { ProductCard } from "@/services/app/_components/product-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";
import { ROOMS_FIRST, useRooms } from "@/services/app/state/rooms";
import { storefrontText as text } from "@/lib/ui-text";
import { RoomRail } from "./room-rail";

export function HomeContent({ newArrivals }: { newArrivals: ReactNode }) {
  const home = useCatalog((s) => s.home.suspend()).data;
  const rooms = useRooms((s) => s.list.suspend(ROOMS_FIRST)).data.items;
  if (!home) return null;
  const { banners, collections, about } = home;
  return (
    <main className="shop-home">
      {rooms.length > 0 && <RoomRail rooms={rooms.slice(0, 6)} />}
      <section className="el-section">
        <div className="el-section-head">
          <h2>{text.newArrivals}</h2>
          <nav aria-label={text.categories} className="shop-categories">
            <Link href="/products">{text.allCategories}</Link>
            {home.categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.id}`}
              >
                {category.name}
              </Link>
            ))}
          </nav>
        </div>
        {newArrivals}
      </section>
      {banners.map((banner, index) => (
        <Banner key={banner.image.url + index} banner={banner} />
      ))}
      {collections.map((collection, index) => (
        <section
          key={collection.title + index}
          className="el-section el-collection"
          data-photo={collection.image ? "" : undefined}
        >
          {collection.image && (
            <img
              src={collection.image.url}
              width={collection.image.width}
              height={collection.image.height}
              alt=""
              loading="lazy"
            />
          )}
          <h2>{collection.title}</h2>
          <ul className="shop-product-grid">
            {collection.products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <About about={about} />
      <ShopFooter />
    </main>
  );
}

function Banner({ banner }: { banner: StorefrontView["banners"][number] }) {
  return (
    <Link
      href={banner.href}
      className="el-banner"
      style={{ background: banner.color }}
    >
      <picture>
        {banner.mobileImage && (
          <source
            media="(max-width: 768px)"
            srcSet={banner.mobileImage.url}
            width={banner.mobileImage.width}
            height={banner.mobileImage.height}
          />
        )}
        <img
          src={banner.image.url}
          width={banner.image.width}
          height={banner.image.height}
          alt={banner.title ? "" : banner.alt}
          loading="lazy"
        />
      </picture>
      {banner.title && (
        <span>
          <strong>{banner.title}</strong>
          {banner.text && <em>{banner.text}</em>}
        </span>
      )}
    </Link>
  );
}

function About({ about }: { about: StorefrontView["about"] }) {
  const [photo] = about.images;
  if (!about.title && !about.text) return null;
  return (
    <section className="el-about">
      {photo && (
        <img
          src={photo.url}
          width={photo.width}
          height={photo.height}
          alt=""
          loading="lazy"
        />
      )}
      <div>
        {about.title && <h2>{about.title}</h2>}
        {about.text && <p>{about.text.split(/\n{2,}/)[0]}</p>}
        <Link href="/about">{text.moreAbout}</Link>
      </div>
    </section>
  );
}
