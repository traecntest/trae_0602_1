"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { SKU } from "@/types";
import { getAvailableAttributes, findSKUByAttributes } from "@/services/productService";
import { cn, formatPrice, formatAttributes } from "@/lib/utils";

interface SKUSelectorProps {
  skus: SKU[];
  onSelect: (sku: SKU | null, attributes: Record<string, string>) => void;
}

const attributeLabels: Record<string, string> = {
  size: "尺寸",
  color: "颜色",
};

export default function SKUSelector({ skus, onSelect }: SKUSelectorProps) {
  const availableAttributes = getAvailableAttributes(skus);
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    const attrNames = Object.keys(availableAttributes);
    const initial: Record<string, string> = {};
    attrNames.forEach((name) => {
      initial[name] = availableAttributes[name][0];
    });
    setSelectedAttributes(initial);
  }, [availableAttributes]);

  useEffect(() => {
    const selectedSku = findSKUByAttributes(skus, selectedAttributes);
    onSelect(selectedSku, selectedAttributes);
  }, [selectedAttributes, skus, onSelect]);

  const handleSelect = (attrName: string, value: string) => {
    const newAttrs = { ...selectedAttributes, [attrName]: value };
    const sku = findSKUByAttributes(skus, newAttrs);

    if (sku && sku.stock === 0) {
      setShakeKey((prev) => prev + 1);
      return;
    }

    setSelectedAttributes(newAttrs);
  };

  const currentSku = findSKUByAttributes(skus, selectedAttributes);
  const currentStock = currentSku?.stock || 0;

  return (
    <div className="space-y-6" key={shakeKey}>
      {Object.entries(availableAttributes).map(([name, values]) => (
        <div key={name}>
          <h4 className="text-sm font-medium text-primary-700 mb-3">
            {attributeLabels[name] || name}
            <span className="text-accent ml-2">
              {selectedAttributes[name] && formatAttributes({ [name]: selectedAttributes[name] })}
            </span>
          </h4>
          <div className="flex flex-wrap gap-3">
            {values.map((value) => {
              const testAttrs = { ...selectedAttributes, [name]: value };
              const sku = findSKUByAttributes(skus, testAttrs);
              const isOutOfStock = sku?.stock === 0;
              const isSelected = selectedAttributes[name] === value;

              return (
                <motion.button
                  key={value}
                  onClick={() => handleSelect(name, value)}
                  className={cn(
                    "relative px-5 py-2.5 rounded-md border-2 transition-all duration-300 min-w-[60px]",
                    isSelected
                      ? "border-accent bg-accent text-white shadow-md"
                      : isOutOfStock
                      ? "border-primary-200 bg-primary-50 text-primary-400 cursor-not-allowed line-through"
                      : "border-primary-200 hover:border-accent hover:shadow-sm"
                  )}
                  whileHover={!isOutOfStock ? { scale: 1.05 } : {}}
                  whileTap={!isOutOfStock ? { scale: 0.95 } : {}}
                  animate={isSelected && !isOutOfStock ? { scale: [1, 1.05, 1] } : {}}
                  transition={{ duration: 0.2 }}
                  disabled={isOutOfStock}
                >
                  <span className="font-medium">{value}</span>
                  {isOutOfStock && (
                    <span className="absolute -top-2 -right-2 text-xs bg-red-500 text-white px-1.5 py-0.5 rounded">
                      缺货
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="flex items-center justify-between p-4 bg-cream rounded-lg">
        <div>
          <p className="text-sm text-primary-500 mb-1">
            当前选择: {formatAttributes(selectedAttributes)}
          </p>
          <p className="text-2xl font-display font-bold text-accent">
            {currentSku ? formatPrice(currentSku.price) : "-"}
          </p>
        </div>
        <div
          className={cn(
            "text-right",
            currentStock <= 5 && currentStock > 0 ? "animate-shake" : ""
          )}
        >
          <p className="text-sm text-primary-500 mb-1">库存</p>
          <p
            className={cn(
              "text-lg font-semibold",
              currentStock === 0
                ? "text-red-600"
                : currentStock <= 5
                ? "text-orange-600"
                : "text-green-600"
            )}
          >
            {currentStock === 0
              ? "暂时缺货"
              : currentStock <= 5
              ? `仅剩 ${currentStock} 件`
              : `库存充足 (${currentStock})`}
          </p>
        </div>
      </div>
    </div>
  );
}
