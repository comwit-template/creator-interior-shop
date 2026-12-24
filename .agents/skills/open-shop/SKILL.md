---
name: open-shop
description: Turn the sample shop into the owner's own interior shop. Fits the name, colors, copy, rooms, the spots to press on the room photos, products, contact details, shipping fee, tab titles and icons to the business, connects database and storage, copies the rooms, products, detail pages, photos, stock and home sections into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their details, asks to fit the site to their shop, add a room or move a spot, connect a database or storage, edit products in the admin, start selling, take real orders or logins, or asks why the admin is empty or an order was not received.
---

# Open the shop

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-shop`, and
their cart and orders stay in their own browser. This skill makes that sample the
owner's shop, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with business details, or "우리 가게에 맞게 바꿔 줘": fit the shop first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Fitted to the business | `src/lib/shop-info.ts`, `src/lib/sample-shop/rooms.ts` and `items.ts` hold the owner's details, rooms and products |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:catalog` succeeds with 0 new products (safe to rerun) |
| Live | `list_envs` has `NEXT_PUBLIC_SHOP_MODE=live` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/shop-info.ts`. Note what is filled in, what is blank and what is still a
   placeholder. If the shop is already live, change it in the admin instead of the
   sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, legal details for the footer (대표, 사업자등록번호, 통신판매업 번호), material, size and
   country of origin of each product, which products are gifted or paid, a logo and photos if they
   have any (per room one photo from above at 2:1 and one at 4:5, per product one square photo),
   and the admin login ID and password (step 9). Do not
   ask again for what was given. If the owner says to decide or leaves something open,
   keep the sample there and list it at the end. Keep working on what is already known.
3. **Fit the shop to the business.** Change every place in the table below, then open the
   home, `/rooms`, every room, the product list, one product, `/about`, the cart and the order
   sheet at 1440px and 390px. In every room press each spot once at both widths: it must sit on
   its own object, and the total must follow. `grep -rni "elm row\|엘름로우" src docs/brand`
   must find nothing but comments.
   No sample name, product or placeholder may remain where the owner gave a real one.
4. **Say what will happen.** A database and a public photo storage will be created, the
   shop copied in, and the site switched to the real shop at the end. The setup message or
   a request to connect is the approval for the remaining steps, migration included: go
   on without asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Follow `docs/shop-resources.md`: `setup_database`, then
   `setup_storage` with `"public": true`, and run every returned `nextSteps`. Keep
   the existing schema and storage client; do not install a generic scaffold.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the shop.** Run `pnpm seed:catalog`. It uploads the photos and registers the
   categories, products with their detail pages, options and stock, rooms with their spots,
   and the home. It never overwrites a product or room the owner edited or a saved home, so fitting
   the shop (step 3) comes before this step.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SHOP_MODE=live`, `APP_URL` and `SITE_URL` (the deployed address in
   `upsert_envs`, see Deploy step 1 in `AGENTS.md`; the local one in `.env`, without
   `SITE_URL`), `SHOP_NAME`, `SHOP_SHIPPING_FEE` and `SHOP_FREE_SHIPPING_THRESHOLD`
   when the owner gave them, and
   different long random values for `APP_AUTH_SECRET` and `ADMIN_AUTH_SECRET` if
   missing. Keep existing secrets, since changing them signs everyone out. Set the admin
   path with `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too.
9. **Admin account.** The owner chooses the login ID and password. Follow
   `src/services/admin/.ai.md`; never invent or show them.
10. **Check, then publish.** Locally compare the home, one room, one product and the admin
    lists with what you checked in step 3 (or the sample). Run `pnpm run validate` and
    `pnpm test`, commit, push, publish and open the live site.

## What to change for the business

Use only what the owner gave. Never invent years in business, reviews, awards,
certifications, origins or ingredients; leave out what is unknown and list it at the end.

| What | Where |
| --- | --- |
| Name, one-line intro, contact, address, opening hours, business numbers | `src/lib/shop-info.ts`. The wordmark, footer, app name, tab titles and share text follow it. |
| Channel addresses, introduction | `about` in `src/lib/sample-shop/items.ts`. The first paragraph and photo also show on the home. Replace the two sample links with the owner's; remove a link the owner does not have. |
| Rooms | `src/lib/sample-shop/rooms.ts`: title, summary, `spots`, `photos`. The order is the order on the home, the first six are shown there. |
| Spots to press | `spots`: `[product id, x, y, phone x, phone y]` in % from the top left of the photo. Open both photos and read the middle of a clear part of each object. Keep them 5% away from the edges and apart from each other (a test checks). Never guess: look at the page afterwards. |
| Products, prices, options, stock | `items` in `items.ts`. Replace the sample products and update every `spots` in `rooms.ts` with them. Options with different prices take a list, lowest first. A sold-out option goes in `soldOut`. |
| Size | The `크기` line of `facts`. It appears under the name on the photo, the list and the detail page. |
| 써 본 말 | `note` of the product. Use only what the owner wrote; delete the sample ones. |
| Paid or gifted products | `sponsor` of the product, for example "광고 · 제품을 받았어요". Ask; never leave it off a product the owner said was gifted, and clear the sample one. |
| Material, origin, care | `facts()` in `items.ts`. `TO_FILL` stays until the owner has given the value. |
| Categories | `categories` in `items.ts` |
| Wide photo with a line of text (optional), home sections | `banners` and `sections` in `items.ts` |
| Shipping fee and free-shipping threshold | `SHIPPING_FEE` and `FREE_SHIPPING_FROM` in `src/lib/sample-shop/visitor.ts` now, the two `SHOP_` settings in step 8 once live |
| Exchange and return terms, dispatch day | `detailNotice` in `items.ts`, only what the owner gave |
| Menu, page titles and words such as 이 집의 물건, 방에서 담기 | `storefrontText` in `src/lib/ui-text.ts`, bottom tabs in `src/services/app/page/layout/app-tabs.ts`, `title` in `src/lib/seo/site-config.ts` |
| Colors | "ELM ROW 테마" in `src/app/globals.css`: `--brand`, `--ink`, `--cherry`, `--tile`, and `backgroundColor` and `themeColor` in `src/lib/pwa/config.ts`. The room photo background `#b5613b` is the floor color shown while a photo loads. Keep text contrast at 4.5:1 or more. |
| Photos | `public/sample/`, each with a small `-s.webp`. Room `room-{id}.webp` 1760×880 (small 640) and `room-{id}-phone.webp` 1080×1350 (small 480). Product `{id}.webp` 1200×1200, close-up `{id}-close.webp` and daily life `life-*.webp` 1040×1300, all with a 480px small one. `pictureSize` in `items.ts` holds the sizes. A room photo taken at an angle works too; only the spots matter. Without photos, keep the sample ones that still fit and give the owner the list of what to replace. |
| Favicon and app icon | `pnpm brand:icons <square picture>` |
| Share image | Edit `docs/brand/og.html`, open it at 1200×630 and save the screenshot as `public/og.png` |

Tests and stories read the sample, so they follow these changes. If one fails after the
change, the sample broke a rule (a link to a missing product, a missing photo, a swatch
without its option, two spots on top of each other); fix the sample, not the test.

## If something fails

| Problem | Do |
| --- | --- |
| `seed:catalog` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded photos. |
| Photos point to an old storage | Remove `.agents/state/seed-photos.json` and run it again before any product is registered. |
| The shop is empty after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SHOP_MODE` out, publish, finish step 7, then switch again. |
| The home or a product did not change on a rerun | Intended: saved homes and existing products and rooms are never overwritten. Edit them in the admin. |

## Tell the user

- What still uses the sample: photos, texts and details the owner did not give.
- The live shop looks like the one just checked. Give the full admin address and say where things are:
  방 for room photos and the spots on them (choose a product, press the photo), daily life photos;
  상품과 SKU → 수정 for photos, options, prices, 상세페이지, 써 본 말 and 광고 표시; 상품과 SKU → 카테고리 관리 for
  category names; 재고 for stock; 연결 설정 for the wide photo, home sections and introduction.
- Whatever is still a sample (prices, facts, stock, business details) must be replaced
  before selling. Each detail page says so at the bottom until the owner clears
  "맨 아래 안내".
- Orders open only after payment is set up. Until then checkout says payment is being
  prepared. When asked, continue with "Payment continuation" in `AGENTS.md`.

## Do not

- Do not switch to live before step 7 succeeds: an empty database shows an empty shop.
- Do not edit `src/lib/sample-shop` to change a live shop. Use the admin.
- Do not delete `src/lib/sample-shop` or `public/sample`: stories and tests use them.
