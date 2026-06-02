"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MapPin,
  CreditCard,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { cn, formatPrice, formatAttributes } from "@/lib/utils";
import { shippingAddressSchema, ShippingAddressInput } from "@/lib/validation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Image from "next/image";
import Link from "next/link";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getCartData, isLoading, fetchCart } = useCartStore();
  const cart = getCartData();
  const [step, setStep] = useState<"address" | "payment" | "processing">(
    "address"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      name: "",
      phone: "",
      province: "",
      city: "",
      address: "",
      zipCode: "",
    },
  });

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    if (!isLoading && items.length === 0) {
      router.push("/cart");
    }
  }, [items, isLoading, router]);

  const onSubmitAddress = (data: ShippingAddressInput) => {
    setStep("payment");
  };

  const handlePlaceOrder = async () => {
    setIsSubmitting(true);
    try {
      const addressData = watch();
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: addressData,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setOrderId(data.data.id);
        setStep("processing");
        await handlePayment(data.data.id);
      }
    } catch (error) {
      console.error("Failed to create order:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePayment = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/pay`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setTimeout(() => {
          router.push(`/orders/${orderId}`);
        }, 500);
      }
    } catch (error) {
      console.error("Payment failed:", error);
    }
  };

  if (isLoading && items.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-10 w-32 bg-primary-200 rounded mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-primary-100 rounded-lg" />
              ))}
            </div>
            <div className="h-64 bg-primary-100 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-4 mb-8">
          <Link href="/cart">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回购物车
            </Button>
          </Link>
          <h1 className="font-display text-3xl font-bold text-primary">
            结算
          </h1>
        </div>

        <div className="flex items-center justify-center mb-12">
          <div className="flex items-center">
            <div
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors",
                step === "address"
                  ? "bg-accent text-white"
                  : "bg-primary text-white"
              )}
            >
              1
            </div>
            <div
              className={cn(
                "w-24 h-1 mx-2 transition-colors",
                step !== "address" ? "bg-primary" : "bg-primary-200"
              )}
            />
            <div
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors",
                step === "payment"
                  ? "bg-accent text-white"
                  : step === "processing"
                  ? "bg-primary text-white"
                  : "bg-primary-200 text-primary-500"
              )}
            >
              {step === "processing" ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "2"
              )}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {step === "address" && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="bg-white rounded-xl shadow-sm border border-primary-100 p-6"
              >
                <h2 className="font-display text-xl font-bold text-primary mb-6 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-accent" />
                  收货地址
                </h2>
                <form
                  onSubmit={handleSubmit(onSubmitAddress)}
                  className="space-y-4"
                >
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="收货人"
                      placeholder="请输入收货人姓名"
                      {...register("name")}
                      error={errors.name?.message}
                    />
                    <Input
                      label="手机号码"
                      placeholder="请输入手机号码"
                      {...register("phone")}
                      error={errors.phone?.message}
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="省份"
                      placeholder="请输入省份"
                      {...register("province")}
                      error={errors.province?.message}
                    />
                    <Input
                      label="城市"
                      placeholder="请输入城市"
                      {...register("city")}
                      error={errors.city?.message}
                    />
                  </div>
                  <Input
                    label="详细地址"
                    placeholder="请输入详细地址"
                    {...register("address")}
                    error={errors.address?.message}
                  />
                  <Input
                    label="邮政编码（选填）"
                    placeholder="请输入邮政编码"
                    {...register("zipCode")}
                    error={errors.zipCode?.message}
                  />
                  <div className="pt-4">
                    <Button
                      type="submit"
                      variant="accent"
                      size="lg"
                      className="w-full md:w-auto px-12"
                    >
                      下一步
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </div>
                </form>
              </motion.div>
            )}

            {step === "payment" && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="bg-white rounded-xl shadow-sm border border-primary-100 p-6"
              >
                <h2 className="font-display text-xl font-bold text-primary mb-6 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-accent" />
                  支付方式
                </h2>

                <div className="space-y-4 mb-8">
                  <div className="border-2 border-accent bg-accent/5 rounded-xl p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center">
                        <CreditCard className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-primary">模拟支付</h3>
                        <p className="text-sm text-primary-500">
                          测试环境专用，点击即可完成支付
                        </p>
                      </div>
                      <Check className="w-6 h-6 text-accent" />
                    </div>
                  </div>

                  <div className="border border-primary-200 rounded-xl p-4 opacity-50 cursor-not-allowed">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                        <span className="text-xl">💳</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-primary">银行卡支付</h3>
                        <p className="text-sm text-primary-500">暂未开通</p>
                      </div>
                    </div>
                  </div>

                  <div className="border border-primary-200 rounded-xl p-4 opacity-50 cursor-not-allowed">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                        <span className="text-xl">📱</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-primary">手机支付</h3>
                        <p className="text-sm text-primary-500">暂未开通</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-cream rounded-xl p-4 mb-6">
                  <h3 className="font-semibold text-primary mb-2">订单摘要</h3>
                  <div className="space-y-2 text-sm">
                    {items.map((item) => (
                      <div
                        key={item.skuId}
                        className="flex items-center gap-3 py-2 border-b border-primary-100 last:border-0"
                      >
                        <div className="relative w-12 h-12 bg-white rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={item.productImage}
                            alt={item.productName}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-primary text-sm line-clamp-1">
                            {item.productName}
                          </p>
                          <p className="text-xs text-primary-500">
                            {formatAttributes(item.attributes)} × {item.quantity}
                          </p>
                        </div>
                        <span className="font-medium text-primary">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setStep("address")}
                  >
                    <ArrowLeft className="mr-2 w-5 h-5" />
                    上一步
                  </Button>
                  <Button
                    variant="accent"
                    size="lg"
                    className="flex-1"
                    onClick={handlePlaceOrder}
                    isLoading={isSubmitting}
                  >
                    确认支付 {formatPrice(cart.total)}
                  </Button>
                </div>
              </motion.div>
            )}

            {step === "processing" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="bg-white rounded-xl shadow-sm border border-primary-100 p-12 text-center"
              >
                <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Loader2 className="w-10 h-10 text-accent animate-spin" />
                </div>
                <h2 className="font-display text-2xl font-bold text-primary mb-3">
                  正在处理支付...
                </h2>
                <p className="text-primary-500 mb-6">
                  请稍候，正在完成支付流程
                </p>
                <div className="max-w-xs mx-auto">
                  <div className="h-2 bg-primary-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-accent"
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 1.5, ease: "easeInOut" }}
                    />
                  </div>
                </div>
              </motion.div>
            )}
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
                  <span
                    className={cn(
                      cart.shipping === 0 ? "text-green-600" : "text-primary"
                    )}
                  >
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

              <div className="text-xs text-primary-400 space-y-2 pt-4 border-t border-primary-100">
                <p className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  支持 7 天无理由退货
                </p>
                <p className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  正品保证，假一赔十
                </p>
                <p className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  满 299 元免运费
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
