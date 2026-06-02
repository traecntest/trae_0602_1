"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: { url: string; sortOrder: number }[];
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const sortedImages = [...images].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-4">
      <div className="relative aspect-square bg-cream-200 rounded-lg overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedIndex}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            <Image
              src={sortedImages[selectedIndex]?.url || ""}
              alt={`${productName} - 图片 ${selectedIndex + 1}`}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
        {sortedImages.map((image, index) => (
          <button
            key={index}
            onClick={() => setSelectedIndex(index)}
            className={cn(
              "relative w-20 h-20 flex-shrink-0 rounded-md overflow-hidden border-2 transition-all duration-300",
              selectedIndex === index
                ? "border-accent ring-2 ring-accent/30"
                : "border-transparent hover:border-primary-300"
            )}
          >
            <Image
              src={image.url}
              alt={`${productName} 缩略图 ${index + 1}`}
              fill
              sizes="80px"
              className="object-cover"
            />
            <div
              className={cn(
                "absolute inset-0 bg-black/20 transition-opacity duration-300",
                selectedIndex === index ? "opacity-0" : "opacity-100 hover:opacity-50"
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
