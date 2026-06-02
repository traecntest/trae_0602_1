"use client";

import { motion } from "framer-motion";
import { Package, CreditCard, Truck, CheckCircle, RotateCcw, XCircle } from "lucide-react";
import { OrderStatus, ORDER_STATUS_LABELS } from "@/types";
import { cn } from "@/lib/utils";

interface OrderTimelineProps {
  status: OrderStatus;
  createdAt?: Date | string;
}

const statusSteps: { status: OrderStatus; label: string; icon: any; color: string }[] = [
  { status: "pending", label: "订单创建", icon: Package, color: "text-yellow-500" },
  { status: "paid", label: "已支付", icon: CreditCard, color: "text-blue-500" },
  { status: "shipped", label: "已发货", icon: Truck, color: "text-purple-500" },
  { status: "completed", label: "已完成", icon: CheckCircle, color: "text-green-500" },
];

export default function OrderTimeline({ status, createdAt }: OrderTimelineProps) {
  const getCurrentStepIndex = () => {
    if (status === "cancelled" || status === "returned") return -1;
    return statusSteps.findIndex((s) => s.status === status);
  };

  const currentIndex = getCurrentStepIndex();
  const isTerminalStatus = status === "cancelled" || status === "returned";

  return (
    <div className="relative">
      {isTerminalStatus ? (
        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
          {status === "cancelled" ? (
            <XCircle className="w-8 h-8 text-red-500" />
          ) : (
            <RotateCcw className="w-8 h-8 text-gray-500" />
          )}
          <div>
            <p className="font-semibold text-primary">{ORDER_STATUS_LABELS[status]}</p>
            <p className="text-sm text-primary-500">
              {status === "cancelled" ? "订单已取消" : "退货处理中"}
            </p>
          </div>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-primary-100" />

          <div className="space-y-6">
            {statusSteps.map((step, index) => {
              const isCompleted = index <= currentIndex;
              const isCurrent = index === currentIndex;
              const Icon = step.icon;

              return (
                <motion.div
                  key={step.status}
                  className="relative flex items-start gap-4 pl-2"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <motion.div
                    className={cn(
                      "relative z-10 w-7 h-7 rounded-full flex items-center justify-center",
                      isCompleted ? "bg-white" : "bg-gray-100"
                    )}
                    initial={false}
                    animate={
                      isCompleted
                        ? {
                            backgroundColor: isCurrent ? "#F59E0B" : "#fff",
                            borderColor: isCurrent ? "#F59E0B" : "#10B981",
                          }
                        : {}
                    }
                    transition={{ duration: 0.3 }}
                    style={{
                      border: `2px solid ${isCompleted ? (isCurrent ? "#F59E0B" : "#10B981") : "#E2E8F0"}`,
                    }}
                  >
                    {isCompleted && !isCurrent ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <Icon
                        className={cn(
                          "w-3.5 h-3.5",
                          isCurrent ? "text-accent" : isCompleted ? "text-green-500" : "text-gray-400"
                        )}
                      />
                    )}
                  </motion.div>

                  <motion.div
                    className="flex-1 pb-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 + 0.1 }}
                  >
                    <p
                      className={cn(
                        "font-medium",
                        isCurrent
                          ? "text-accent font-semibold"
                          : isCompleted
                          ? "text-primary"
                          : "text-gray-400"
                      )}
                    >
                      {step.label}
                      {isCurrent && " (当前)"}
                    </p>
                    {isCurrent && index === 0 && createdAt && (
                      <p className="text-xs text-primary-500">
                        创建于 {new Date(createdAt).toLocaleString("zh-CN")}
                      </p>
                    )}
                  </motion.div>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            className="absolute left-5 top-0 w-0.5 bg-gradient-to-b from-green-500 via-blue-500 to-accent origin-top"
            initial={{ scaleY: 0 }}
            animate={{
              scaleY: currentIndex >= 0 ? (currentIndex + 1) / statusSteps.length : 0,
            }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          />
        </div>
      )}
    </div>
  );
}
