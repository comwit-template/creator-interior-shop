"use client";
import Link from "next/link";
import { XIcon } from "lucide-react";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";
import { DetailScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import { formatMoney } from "@/lib/commerce";
import { sampleShop } from "@/lib/shop-mode";
import { commerceText, storefrontText as text } from "@/lib/ui-text";
import { useHydrated } from "@/services/app/_components/use-hydrated";
import { QuantityStepper } from "@/services/app/_components/quantity-stepper";

export default function Cart() {
  const me = useUser((s) => s.me.data);
  const hydrated = useHydrated();
  return (
    <DetailScreen fallback="/products" title={text.cart}>
      <main className="el-panel">
        <h1 className="shop-page-title">{text.cart}</h1>
        {!hydrated ? (
          <p role="status">장바구니를 불러오는 중…</p>
        ) : me ? (
          <CartItems userId={me.id} />
        ) : (
          <Button asChild>
            <Link href="/login">로그인하고 장바구니 보기</Link>
          </Button>
        )}
      </main>
    </DetailScreen>
  );
}
function CartItems({ userId }: { userId: string }) {
  const state = useCart((s) => ({
    cart: s.cart.load(userId),
    error: s.error,
    busy: s.isSaving,
    actions: s.actions,
  }));
  const cart = state.cart.data;
  if (state.cart.isError)
    return (
      <Alert tone="destructive">
        장바구니를 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!cart) return <p role="status">장바구니를 불러오는 중…</p>;
  if (!cart.items.length)
    return (
      <div className="shop-empty">
        <p>장바구니가 비어 있습니다.</p>
        <Button asChild>
          <Link href="/rooms">방 보러 가기</Link>
        </Button>
      </div>
    );
  return (
    <>
      {state.error && <Alert tone="destructive">{state.error}</Alert>}
      <ul className="shop-cart-list">
        {cart.items.map((item) => (
          <li key={item.skuId}>
            {item.image && (
              <Link href={`/products/${item.productId}`}>
                <img
                  src={item.image.thumb ?? item.image.url}
                  width={item.image.width}
                  height={item.image.height}
                  alt=""
                />
              </Link>
            )}
            <div>
              <h2>
                <Link href={`/products/${item.productId}`}>{item.name}</Link>
              </h2>
              {item.optionLabel !== commerceText.defaultOption && (
                <p>{item.optionLabel}</p>
              )}
              {!item.purchasable && (
                <p className="text-destructive">
                  현재 수량으로 주문할 수 없습니다.
                </p>
              )}
              <QuantityStepper
                label={item.name}
                value={item.quantity}
                max={Math.min(99, item.available)}
                disabled={state.busy}
                onChange={(quantity) =>
                  void state.actions.setQuantity(item.skuId, quantity)
                }
              />
            </div>
            <strong>{formatMoney(item.unitPrice * item.quantity)}</strong>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`${item.name} 빼기`}
              disabled={state.busy}
              onClick={() => void state.actions.setQuantity(item.skuId, 0)}
            >
              <XIcon />
            </Button>
          </li>
        ))}
      </ul>
      <dl className="el-sum">
        <div>
          <dt>상품 금액</dt>
          <dd>{formatMoney(cart.subtotal)}</dd>
        </div>
        <div>
          <dt>배송비</dt>
          <dd>{cart.shippingFee ? formatMoney(cart.shippingFee) : "무료"}</dd>
        </div>
        <div>
          <dt>배송비 포함 합계</dt>
          <dd>{cart.totalLabel}</dd>
        </div>
      </dl>
      {state.busy || cart.items.some((item) => !item.purchasable) ? (
        <Button className="el-wide" disabled>
          {sampleShop ? "견본 주문서 보기" : "주문서 보기"}
        </Button>
      ) : (
        <Button className="el-wide" asChild>
          <Link href="/checkout">
            {sampleShop ? "견본 주문서 보기" : "주문서 보기"}
          </Link>
        </Button>
      )}
      {sampleShop && <p className="el-note">{text.sampleOrder}</p>}
    </>
  );
}
