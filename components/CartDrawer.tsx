"use client";

import Link from "next/link";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { cn, formatPrice, formatAttributes } from "@/lib/utils";
import Button from "./ui/Button";
import Image from "next/image";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, getCartData, updateQuantity, removeItem, isLoading } = useCartStore();
  const cart = getCartData();

  const handleUpdateQuantity = async (skuId: string, delta: number) => {
    const item = items.find((i) => i.skuId === skuId);
    if (!item) return;
    const newQuantity = item.quantity + delta;
    if (newQuantity <= 0) {
      await removeItem(skuId);
    } else {
      await updateQuantity(skuId, newQuantity);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-primary-100">
              <h2 className="font-display text-2xl font-bold text-primary">
                购物车
                <span className="ml-2 text-sm font-normal text-primary-500">
                  ({items.length} 件商品)
                </span>
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-primary-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-primary-600" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <ShoppingBag className="w-16 h-16 text-primary-300 mb-4" />
                  <p className="text-primary-500 mb-4">购物车是空的</p>
                  <Button onClick={onClose} variant="outline" size="sm">
                    去逛逛
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <motion.div
                      key={item.skuId}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex gap-4 p-4 bg-cream rounded-lg group"
                    >
                      <div className="relative w-20 h-20 flex-shrink-0 bg-white rounded-md overflow-hidden">
                        <Image
                          src={item.productImage}
                          alt={item.productName}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-primary line-clamp-1 mb-1">
                          {item.productName}
                        </h4>
                        <p className="text-xs text-primary-500 mb-2">
                          {formatAttributes(item.attributes)}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-accent font-semibold">
                            {formatPrice(item.price)}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleUpdateQuantity(item.skuId, -1)}
                              className="w-7 h-7 flex items-center justify-center rounded-full bg-white border border-primary-200 hover:border-accent hover:text-accent transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center font-medium text-primary">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => handleUpdateQuantity(item.skuId, 1)}
                              className="w-7 h-7 flex items-center justify-center rounded-full bg-white border border-primary-200 hover:border-accent hover:text-accent transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.skuId)}
                        className="p-1 text-primary-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all self-start"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-primary-100 p-6 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-primary-500">商品小计</span>
                    <span className="text-primary">{formatPrice(cart.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-primary-500">运费</span>
                    <span className={cn(cart.shipping === 0 ? "text-green-600" : "text-primary")}>
                      {cart.shipping === 0 ? "免运费" : formatPrice(cart.shipping)}
                    </span>
                  </div>
                  {cart.shipping > 0 && (
                    <p className="text-xs text-accent">
                      再购 {formatPrice(299 - cart.subtotal)} 即可免运费
                    </p>
                  )}
                  <div className="flex justify-between pt-2 border-t border-primary-100">
                    <span className="font-semibold text-primary">合计</span>
                    <span className="text-2xl font-display font-bold text-accent">
                      {formatPrice(cart.total)}
                    </span>
                  </div>
                </div>
                <Link href="/cart" className="block">
                  <Button variant="accent" className="w-full" onClick={onClose}>
                    去结算
                  </Button>
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
