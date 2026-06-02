import { create } from "zustand";
import { Cart, CartItem } from "@/types";
import { calculateShipping } from "@/lib/utils";

interface CartStore {
  items: CartItem[];
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addItem: (skuId: string, quantity: number) => Promise<boolean>;
  updateQuantity: (skuId: string, quantity: number) => Promise<boolean>;
  removeItem: (skuId: string) => Promise<boolean>;
  clearCart: () => Promise<void>;
  getCartData: () => Cart;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  isLoading: false,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      if (data.success && data.data?.items) {
        set({ items: data.data.items });
      }
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async (skuId: string, quantity: number) => {
    try {
      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skuId, quantity }),
      });
      const data = await res.json();
      if (data.success) {
        await get().fetchCart();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to add item:", error);
      return false;
    }
  },

  updateQuantity: async (skuId: string, quantity: number) => {
    try {
      const res = await fetch(`/api/cart/items/${skuId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      const data = await res.json();
      if (data.success) {
        await get().fetchCart();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to update quantity:", error);
      return false;
    }
  },

  removeItem: async (skuId: string) => {
    try {
      const res = await fetch(`/api/cart/items/${skuId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        await get().fetchCart();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to remove item:", error);
      return false;
    }
  },

  clearCart: async () => {
    try {
      const res = await fetch("/api/cart", { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        set({ items: [] });
      }
    } catch (error) {
      console.error("Failed to clear cart:", error);
    }
  },

  getCartData: () => {
    const { items } = get();
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = calculateShipping(subtotal);
    const total = subtotal + shipping;
    return { items, subtotal, shipping, total };
  },
}));
