"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Package,
  Search,
  ChevronRight,
  Clock,
  Check,
  Truck,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Order, OrderStatus } from "@/types";
import {
  formatPrice,
  formatDate,
  cn,
} from "@/lib/utils";
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/types";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");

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

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        fetchOrders();
      }
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.shippingAddress.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusOptions: { value: OrderStatus | "all"; label: string }[] = [
    { value: "all", label: "全部" },
    { value: "pending", label: "待支付" },
    { value: "paid", label: "已支付" },
    { value: "shipped", label: "已发货" },
    { value: "completed", label: "已完成" },
    { value: "returned", label: "已退货" },
    { value: "cancelled", label: "已取消" },
  ];

  const getNextStatusAction = (order: Order) => {
    switch (order.status) {
      case "paid":
        return { status: "shipped" as OrderStatus, label: "发货", icon: <Truck className="w-4 h-4" /> };
      case "shipped":
        return { status: "completed" as OrderStatus, label: "确认收货", icon: <Check className="w-4 h-4" /> };
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-10 w-40 bg-primary-200 rounded mb-8" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-primary-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-primary flex items-center gap-3">
              <Package className="w-8 h-8" />
              订单管理
            </h1>
            <p className="text-primary-500 mt-1">
              共 {orders.length} 个订单
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-primary-100 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
              <Input
                placeholder="搜索订单号或收货人..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setStatusFilter(option.value)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    statusFilter === option.value
                      ? "bg-accent text-white"
                      : "bg-cream text-primary-600 hover:bg-primary-100"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-primary-100 p-12 text-center">
              <Package className="w-16 h-16 mx-auto mb-4 text-primary-200" />
              <p className="text-primary-500">没有找到订单</p>
            </div>
          ) : (
            filteredOrders.map((order, index) => {
              const nextAction = getNextStatusAction(order);
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.4 }}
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
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium text-primary">
                            {order.shippingAddress.name}
                          </span>
                          <span className="text-primary-500">
                            {order.shippingAddress.phone}
                          </span>
                        </div>
                        <p className="text-sm text-primary-600 mb-3">
                          {order.shippingAddress.province}{" "}
                          {order.shippingAddress.city}{" "}
                          {order.shippingAddress.address}
                        </p>
                        <div className="text-sm text-primary-500">
                          共{" "}
                          {order.items.reduce(
                            (sum, item) => sum + item.quantity,
                            0
                          )}{" "}
                          件商品
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <div className="text-sm text-primary-500 mb-1">
                            订单金额
                          </div>
                          <div className="text-2xl font-display font-bold text-accent">
                            {formatPrice(order.total)}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {nextAction && (
                            <Button
                              variant="accent"
                              size="sm"
                              onClick={() =>
                                updateStatus(order.id, nextAction.status)
                              }
                            >
                              {nextAction.icon}
                              <span className="ml-1">{nextAction.label}</span>
                            </Button>
                          )}
                          {order.status === "pending" && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-500 border-red-200 hover:bg-red-50"
                              onClick={() =>
                                updateStatus(order.id, "cancelled")
                              }
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              取消订单
                            </Button>
                          )}
                          <Link href={`/orders/${order.id}`}>
                            <Button variant="ghost" size="sm">
                              详情
                              <ChevronRight className="w-4 h-4 ml-1" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </motion.div>
    </div>
  );
}
