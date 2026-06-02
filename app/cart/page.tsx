"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Trash2, Minus, Plus, ArrowRight, Package } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { cn, formatPrice, formatAttributes } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Image from "next/image";

export default function CartPage() {
  const router = useRouter();
  const { items, getCartData, updateQuantity, removeItem, isLoading, fetchCart } = useCartStore();
  const cart = getCartData();
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleUpdateQuantity = async (skuId: string, delta: number) => {
    const item = items.find((i) => i.skuId === skuId);
    if (!item) return;
    const newQuantity = item.quantity + delta;
    await updateQuantity(skuId, newQuantity);
  };

  const handleRemoveItem = async (skuId: string) => {
    setRemovingId(skuId);
    await removeItem(skuId);
    setRemovingId(null);
  };

  if (isLoading && items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-10 w-32 bg-primary-200 rounded mb-8" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-primary-100 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <ShoppingCart className="w-20 h-20 text-primary-200 mx-auto mb-6" />
          <h2 className="font-display text-3xl font-bold text-primary mb-4">
            购物车是空的
          </h2>
          <p className="text-primary-500 mb-8 max-w-md mx-auto">
            快去挑选心仪的商品吧，优惠不等人哦！
          </p>
          <Link href="/products">
            <Button variant="accent" size="lg">
              去逛逛
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="font-display text-3xl lg:text-4xl font-bold text-primary flex items-center gap-3">
          <ShoppingCart className="w-8 h-8" />
          购物车
          <span className="text-lg font-normal text-primary-500">
            ({items.length} 件商品)
          </span>
        </h1>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.div
                key={item.skuId}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{
                  opacity: 0,
                  x: 100,
                  transition: { duration: 0.3 },
                }}
                className={cn(
                  "flex gap-4 p-6 bg-white rounded-xl shadow-sm border border-primary-100",
                  removingId === item.skuId && "opacity-50"
                )}
              >
                <div className="relative w-24 h-24 flex-shrink-0 bg-cream rounded-lg overflow-hidden">
                  <Image
                    src={item.productImage}
                    alt={item.productName}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-medium text-primary hover:text-accent transition-colors line-clamp-1 mb-1 block"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-sm text-primary-500 mb-3">
                    {formatAttributes(item.attributes)}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-primary-200 rounded-md overflow-hidden">
                        <button
                          onClick={() => handleUpdateQuantity(item.skuId, -1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-primary-50 transition-colors text-primary-600 disabled:opacity-50"
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-10 text-center font-medium text-primary">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.skuId, 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-primary-50 transition-colors text-primary-600"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        onClick={() => handleRemoveItem(item.skuId)}
                        className="p-2 text-primary-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <span className="text-accent font-semibold text-lg">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="bg-white rounded-xl shadow-sm border border-primary-100 p-6 sticky top-24"
          >
            <h3 className="font-display text-xl font-bold text-primary mb-6">
              订单摘要
            </h3>

            <div className="space-y-4 mb-6">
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
                <div className="bg-accent/10 text-accent px-3 py-2 rounded-lg text-sm">
                  再购 {formatPrice(299 - cart.subtotal)} 即可免运费
                </div>
              )}
              <div className="flex justify-between pt-4 border-t border-primary-100">
                <span className="font-semibold text-primary text-lg">应付总额</span>
                <span className="text-3xl font-display font-bold text-accent">
                  {formatPrice(cart.total)}
                </span>
              </div>
            </div>

            <Button
              variant="accent"
              size="lg"
              className="w-full"
              onClick={() => router.push("/checkout")}
            >
              去结算
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>

            <Link href="/products" className="block mt-4 text-center">
              <Button variant="ghost" size="sm" className="w-full">
                继续购物
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
