import { action } from "@comwit/state";
import { cart as api } from "../../source";
import { notInCart } from "@/lib/commerce";
import { mutate } from "@/lib/commerce-state";
import { cart } from "../model";
import type { CartActions } from "../types";
export const manageActions = action<CartActions>(({ state }) => {
  class CartActions {
    private model = state(cart);
    private last: Promise<unknown> = Promise.resolve();
    /** 사진에서 물건을 잇달아 눌러도 빠지지 않게 앞의 것이 끝난 다음에 담는다. */
    add(skuId: string, quantity: number) {
      const next = this.last.then(() => this.put(skuId, quantity));
      this.last = next;
      return next;
    }
    private async put(skuId: string, quantity: number) {
      this.model.isSaving = true;
      this.model.error = null;
      try {
        const current = await api.find();
        const previous =
          current.items.find((item) => item.skuId === skuId)?.quantity ?? 0;
        await api.setQuantity(skuId, previous + quantity);
        await this.refresh();
        return true;
      } catch (error) {
        this.model.error =
          error instanceof Error ? error.message : "담지 못했습니다.";
        return false;
      } finally {
        this.model.isSaving = false;
      }
    }
    async addAll(skuIds: string[]) {
      if (this.model.isSaving || !skuIds.length) return false;
      this.model.isSaving = true;
      this.model.error = null;
      try {
        const current = await api.find();
        for (const skuId of notInCart(skuIds, current.items))
          await api.setQuantity(skuId, 1);
        return true;
      } catch (error) {
        this.model.error =
          error instanceof Error ? error.message : "담지 못했습니다.";
        return false;
      } finally {
        // 중간에 멈춰도 그때까지 담은 것은 장바구니에 보이게 한다.
        await this.refresh();
        this.model.isSaving = false;
      }
    }
    async refresh() {
      await this.model.cart.refetch();
    }
    async setQuantity(skuId: string, quantity: number) {
      await mutate(this.model, async () => {
        await api.setQuantity(skuId, quantity);
        await this.refresh();
      });
    }
  }
  return new CartActions();
});
