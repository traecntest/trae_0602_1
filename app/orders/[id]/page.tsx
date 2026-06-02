"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Package,
  MapPin,
  ArrowLeft,
  CreditCard,
  Truck,
  CheckCircle,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { Order } from "@/types";
import {
  formatPrice,
  formatDate,
  formatAttributes,
  cn,
} from "@/lib/utils";
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/types";
import Button from "@/components/ui/Button";
import OrderTimeline from "@/components/OrderTimeline";
import Image from "next/image";

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchOrder();
    }
  }, [params.id]);

  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/orders/${params.id}`);
      const data = await res.json();
      if (data.success && data.data) {
        setOrder(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch order:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePay = async () => {
    if (!order) return;
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/pay`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        fetchOrder();
      }
    } catch (error) {
      console.error("Payment failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReturn = async () => {
    if (!order) return;
    if (!confirm("确定要申请退货吗？")) return;
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/return`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        fetchOrder();
      }
    } catch (error) {
      console.error("Return failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-10 w-40 bg-primary-200 rounded mb-8" />
          <div className="h-64 bg-primary-100 rounded-xl" />
          <div className="h-48 bg-primary-100 rounded-xl" />
          <div className="h-64 bg-primary-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <Package className="w-20 h-20 text-primary-200 mx-auto mb-6" />
        <h2 className="font-display text-3xl font-bold text-primary mb-4">
          订单不存在
        </h2>
        <p className="text-primary-500 mb-8">
          您访问的订单可能已被删除或不存在
        </p>
        <Link href="/orders">
          <Button variant="accent" size="lg">
            返回订单列表
          </Button>
        </Link>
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
        <div className="flex items-center gap-4 mb-8">
          <Link href="/orders">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回订单列表
            </Button>
          </Link>
          <h1 className="font-display text-3xl font-bold text-primary">
            订单详情
          </h1>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-primary-100 p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm text-primary-500 mb-1">
                订单号：{order.orderNo}
              </p>
              <p className="text-sm text-primary-400">
                下单时间：{formatDate(order.createdAt)}
              </p>
            </div>
            <span
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium",
                ORDER_STATUS_COLORS[order.status]
              )}
            >
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </div>

          <OrderTimeline status={order.status} />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-primary-100 p-6">
              <h2 className="font-display text-xl font-bold text-primary mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-accent" />
                收货地址
              </h2>
              <div className="bg-cream rounded-lg p-4">
                <p className="font-medium text-primary mb-1">
                  {order.shippingAddress.name}
                  <span className="text-primary-500 ml-3">
                    {order.shippingAddress.phone}
                  </span>
                </p>
                <p className="text-primary-600">
                  {order.shippingAddress.province} {order.shippingAddress.city}{" "}
                  {order.shippingAddress.address}
                  {order.shippingAddress.zipCode &&
                    ` 邮编：${order.shippingAddress.zipCode}`}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-primary-100 p-6">
              <h2 className="font-display text-xl font-bold text-primary mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-accent" />
                商品信息
              </h2>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 py-4 border-b border-primary-100 last:border-0"
                  >
                    <div className="relative w-20 h-20 bg-cream rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={item.productImage}
                        alt={item.productName}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-primary line-clamp-1 mb-1">
                        {item.productName}
                      </p>
                      <p className="text-sm text-primary-500 mb-2">
                        {formatAttributes(item.attributes)}
                      </p>
                      <p className="text-sm text-primary-400">
                        SKU：{item.skuCode}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-primary">
                        {formatPrice(item.price)}
                      </p>
                      <p className="text-sm text-primary-500">
                        × {item.quantity}
                      </p>
                      <p className="font-semibold text-accent mt-1">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-primary-100 p-6 sticky top-24">
              <h2 className="font-display text-xl font-bold text-primary mb-6">
                订单摘要
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-primary-500">商品小计</span>
                  <span className="text-primary">{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-primary-500">运费</span>
                  <span
                    className={cn(
                      order.shipping === 0 ? "text-green-600" : "text-primary"
                    )}
                  >
                    {order.shipping === 0 ? "免运费" : formatPrice(order.shipping)}
                  </span>
                </div>
                <div className="flex justify-between pt-4 border-t border-primary-100">
                  <span className="font-semibold text-primary">应付总额</span>
                  <span className="text-3xl font-display font-bold text-accent">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {order.status === "pending" && (
                  <Button
                    variant="accent"
                    size="lg"
                    className="w-full"
                    onClick={handlePay}
                    isLoading={isProcessing}
                  >
                    <CreditCard className="w-5 h-5 mr-2" />
                    立即支付
                  </Button>
                )}
                {order.status === "paid" && (
                  <div className="bg-blue-50 text-blue-700 p-4 rounded-lg text-center">
                    <Truck className="w-8 h-8 mx-auto mb-2" />
                    <p className="font-medium">等待商家发货</p>
                    <p className="text-sm text-blue-600 mt-1">
                      商品将在 1-3 个工作日内发出
                    </p>
                  </div>
                )}
                {order.status === "shipped" && (
                  <div className="bg-purple-50 text-purple-700 p-4 rounded-lg text-center">
                    <Truck className="w-8 h-8 mx-auto mb-2" />
                    <p className="font-medium">商品已发出</p>
                    <p className="text-sm text-purple-600 mt-1">
                      请注意查收
                    </p>
                  </div>
                )}
                {order.status === "completed" && (
                  <>
                    <div className="bg-green-50 text-green-700 p-4 rounded-lg text-center mb-3">
                      <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                      <p className="font-medium">交易已完成</p>
                      <p className="text-sm text-green-600 mt-1">
                        感谢您的购买
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full"
                      onClick={handleReturn}
                      isLoading={isProcessing}
                    >
                      <RotateCcw className="w-5 h-5 mr-2" />
                      申请退货
                    </Button>
                  </>
                )}
                {order.status === "returned" && (
                  <div className="bg-gray-50 text-gray-700 p-4 rounded-lg text-center">
                    <RotateCcw className="w-8 h-8 mx-auto mb-2" />
                    <p className="font-medium">已退货</p>
                    <p className="text-sm text-gray-600 mt-1">
                      退款将在 3-7 个工作日内原路返回
                    </p>
                  </div>
                )}
                {order.status === "cancelled" && (
                  <div className="bg-red-50 text-red-700 p-4 rounded-lg text-center">
                    <RotateCcw className="w-8 h-8 mx-auto mb-2" />
                    <p className="font-medium">订单已取消</p>
                  </div>
                )}
              </div>

              {isProcessing && (
                <div className="mt-4 flex items-center justify-center text-primary-500">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  处理中...
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
