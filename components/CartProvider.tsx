"use client";

import { useEffect, ReactNode } from "react";
import { useCartStore } from "@/store/cartStore";

interface CartProviderProps {
  children: ReactNode;
}

export default function CartProvider({ children }: CartProviderProps) {
  const fetchCart = useCartStore((state) => state.fetchCart);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  return <>{children}</>;
}
