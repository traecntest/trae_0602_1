"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, ShoppingCart, Package, CheckCircle } from "lucide-react";
import Link from "next/link";
import { getProductBySlug } from "@/services/productService";
import { useCartStore } from "@/store/cartStore";
import { SKU, Product } from "@/types";
import { formatPrice } from "@/lib/utils";
import ProductGallery from "@/components/ProductGallery";
import SKUSelector from "@/components/SKUSelector";
import Button from "@/components/ui/Button";

interface ProductPageProps {
  params: { slug: string };
}

export default function ProductPage({ params }: ProductPageProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSku, setSelectedSku] = useState<SKU | null>(null);
  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${params.slug}`);
        const data = await res.json();
        if (data.success) {
          setProduct(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch product:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [params.slug]);

  const handleSkuSelect = useCallback(
    (sku: SKU | null, attrs: Record<string, string>) => {
      setSelectedSku(sku);
      setSelectedAttrs(attrs);
    },
    []
  );

  const handleAddToCart = async () => {
    if (!selectedSku || selectedSku.stock === 0) return;

    setIsAdding(true);
    const success = await addItem(selectedSku.id, quantity);

    if (success) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    }

    setIsAdding(false);
  };

  const handleBuyNow = async () => {
    if (!selectedSku || selectedSku.stock === 0) return;

    setIsAdding(true);
    await addItem(selectedSku.id, quantity);
    setIsAdding(false);
    router.push("/cart");
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse">
          <div className="h-8 w-32 bg-primary-200 rounded mb-8" />
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="aspect-square bg-primary-200 rounded-lg" />
            <div className="space-y-4">
              <div className="h-12 bg-primary-200 rounded w-3/4" />
              <div className="h-6 bg-primary-200 rounded w-1/4" />
              <div className="h-24 bg-primary-200 rounded" />
              <div className="h-12 bg-primary-200 rounded w-1/3" />
              <div className="h-40 bg-primary-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <Package className="w-16 h-16 text-primary-300 mx-auto mb-4" />
        <h2 className="font-display text-2xl font-bold text-primary mb-4">
          商品不存在
        </h2>
        <Link href="/products">
          <Button variant="outline">返回商品列表</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="mb-8"
      >
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-primary-600 hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回商品列表</span>
        </Link>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <ProductGallery images={product.images} productName={product.name} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="space-y-8"
        >
          <div>
            <h1 className="font-display text-3xl lg:text-4xl font-bold text-primary mb-4">
              {product.name}
            </h1>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-display font-bold text-accent">
                {selectedSku
                  ? formatPrice(selectedSku.price)
                  : formatPrice(product.basePrice)}
              </span>
              {product.skus.length > 1 && (
                <span className="text-sm text-primary-500">
                  {product.skus.length} 个规格可选
                </span>
              )}
            </div>
            <p className="text-primary-600 leading-relaxed whitespace-pre-wrap">
              {product.description}
            </p>
          </div>

          <SKUSelector skus={product.skus} onSelect={handleSkuSelect} />

          <div className="flex items-center gap-4">
            <span className="text-primary-600">数量</span>
            <div className="flex items-center border border-primary-200 rounded-md overflow-hidden">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-4 py-2 hover:bg-primary-50 transition-colors text-primary-600"
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="px-6 py-2 font-medium text-primary border-x border-primary-200 min-w-[60px] text-center">
                {quantity}
              </span>
              <button
                onClick={() =>
                  setQuantity(
                    Math.min(selectedSku?.stock || 99, quantity + 1)
                  )
                }
                className="px-4 py-2 hover:bg-primary-50 transition-colors text-primary-600"
                disabled={!!(selectedSku && quantity >= selectedSku.stock)}
              >
                +
              </button>
            </div>
            {selectedSku && (
              <span className="text-sm text-primary-400">
                库存 {selectedSku.stock} 件
              </span>
            )}
          </div>

          <div className="flex gap-4">
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={handleAddToCart}
              isLoading={isAdding}
              disabled={!selectedSku || selectedSku.stock === 0}
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              加入购物车
            </Button>
            <Button
              variant="accent"
              size="lg"
              className="flex-1"
              onClick={handleBuyNow}
              isLoading={isAdding}
              disabled={!selectedSku || selectedSku.stock === 0}
            >
              立即购买
            </Button>
          </div>

          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-3 rounded-lg"
            >
              <CheckCircle className="w-5 h-5" />
              <span>已成功加入购物车</span>
            </motion.div>
          )}

          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-primary-100">
            {[
              { icon: "🚚", text: "快速配送" },
              { icon: "🛡️", text: "正品保证" },
              { icon: "↩️", text: "7天退换" },
            ].map((item) => (
              <div
                key={item.text}
                className="text-center p-3 bg-cream rounded-lg"
              >
                <div className="text-2xl mb-1">{item.icon}</div>
                <span className="text-sm text-primary-600">{item.text}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
