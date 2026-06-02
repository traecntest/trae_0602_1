"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Product } from "@/types";
import { formatPrice } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const firstImage = product.images[0]?.url;
  const minPrice = Math.min(...product.skus.map((sku) => sku.price));
  const maxPrice = Math.max(...product.skus.map((sku) => sku.price));
  const hasMultiplePrices = minPrice !== maxPrice;
  const totalStock = product.skus.reduce((sum, sku) => sum + sku.stock, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group"
    >
      <Link href={`/products/${product.slug}`} className="block">
        <div className="card relative overflow-hidden">
          <div className="relative aspect-square overflow-hidden bg-cream-200">
            {firstImage && (
              <Image
                src={firstImage}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                priority={index < 4}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="bg-white text-primary px-6 py-2 rounded-md font-medium transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                查看详情
              </span>
            </div>
            {totalStock === 0 && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="bg-red-500 text-white px-4 py-2 rounded-md font-medium">
                  暂时缺货
                </span>
              </div>
            )}
          </div>
          <div className="p-4">
            <h3 className="font-display text-lg font-semibold text-primary mb-2 group-hover:text-accent transition-colors line-clamp-1">
              {product.name}
            </h3>
            <p className="text-primary-500 text-sm mb-3 line-clamp-2 min-h-[40px]">
              {product.description}
            </p>
            <div className="flex items-center justify-between">
              <div>
                {hasMultiplePrices ? (
                  <span className="text-accent font-semibold text-lg">
                    {formatPrice(minPrice)} - {formatPrice(maxPrice)}
                  </span>
                ) : (
                  <span className="text-accent font-semibold text-lg">
                    {formatPrice(minPrice)}
                  </span>
                )}
              </div>
              <span className="text-xs text-primary-400">
                {product.skus.length} 个规格
              </span>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 overflow-hidden">
            <div className="absolute top-0 right-0 w-12 h-12 bg-diagonal-stripe transform rotate-45 translate-x-6 -translate-y-6 opacity-50" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
