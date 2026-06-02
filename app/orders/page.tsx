"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Package, ArrowRight, ChevronRight, Clock } from "lucide-react";
import { Order } from "@/types";
import {
  formatPrice,
  formatDate,
  formatAttributes,
  cn,
} from "@/lib/utils";
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/types";
import Button from "@/components/ui/Button";
import Image from "next/image";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (data.success && data.data) {
        setOrders(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-10 w-32 bg-primary-200 rounded mb-8" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-primary-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Package className="w-20 h-20 text-primary-200 mx-auto mb-6" />
          <h2 className="font-display text-3xl font-bold text-primary mb-4">
            暂无订单
          </h2>
          <p className="text-primary-500 mb-8 max-w-md mx-auto">
            还没有任何订单，快去挑选心仪的商品吧！
          </p>
          <Link href="/products">
            <Button variant="accent" size="lg">
              去购物
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="font-display text-3xl lg:text-4xl font-bold text-primary mb-8 flex items-center gap-3">
          <Package className="w-8 h-8" />
          我的订单
        </h1>

        <div className="space-y-6">
          {orders.map((order, index) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
              className="bg-white rounded-xl shadow-sm border border-primary-100 overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 bg-cream border-b border-primary-100">
                <div className="flex items-center gap-4">
                  <span className="text-sm text-primary-500">
                    订单号：{order.orderNo}
                  </span>
                  <span className="text-sm text-primary-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(order.createdAt)}
                  </span>
                </div>
                <span
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium",
                    ORDER_STATUS_COLORS[order.status]
                  )}
                >
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
              </div>

              <div className="p-6">
                <div className="space-y-4 mb-6">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4"
                    >
                      <div className="relative w-16 h-16 bg-cream rounded-lg overflow-hidden flex-shrink-0">
                        <Image
                          src={item.productImage}
                          alt={item.productName}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-primary line-clamp-1">
                          {item.productName}
                        </p>
                        <p className="text-sm text-primary-500">
                          {formatAttributes(item.attributes)} × {item.quantity}
                        </p>
                      </div>
                      <span className="font-medium text-primary">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-primary-100">
                  <div className="text-sm text-primary-500">
                    共 {order.items.reduce((sum, item) => sum + item.quantity, 0)} 件商品，
                    合计{" "}
                    <span className="text-2xl font-display font-bold text-accent ml-1">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link href={`/orders/${order.id}`}>
                      <Button variant="outline" size="sm">
                        查看详情
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                    {order.status === "pending" && (
                      <Link href={`/orders/${order.id}`}>
                        <Button variant="accent" size="sm">
                          立即支付
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
