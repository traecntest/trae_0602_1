"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  Search,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";
import { Product } from "@/types";
import { formatPrice, formatDate } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Image from "next/image";
import Link from "next/link";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (data.success && data.data) {
        setProducts(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm("确定要删除这个商品吗？")) return;
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchProducts();
      }
    } catch (error) {
      console.error("Failed to delete product:", error);
    }
  };

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="flex justify-between items-center">
            <div className="h-10 w-40 bg-primary-200 rounded" />
            <div className="h-10 w-32 bg-primary-200 rounded" />
          </div>
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-primary-100 rounded-xl" />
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
              商品管理
            </h1>
            <p className="text-primary-500 mt-1">
              共 {products.length} 个商品
            </p>
          </div>
          <Link href="/admin/products/new">
            <Button variant="accent" size="lg">
              <Plus className="w-5 h-5 mr-2" />
              添加商品
            </Button>
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-primary-100 p-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
            <Input
              placeholder="搜索商品名称或标识..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-primary-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-cream">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                    商品
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                    SKU 数量
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                    基础价格
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                    创建时间
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-primary">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-100">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-primary-500"
                    >
                      <Package className="w-12 h-12 mx-auto mb-3 text-primary-200" />
                      <p>没有找到商品</p>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product, index) => (
                    <motion.tr
                      key={product.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.3 }}
                      className="hover:bg-cream/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="relative w-14 h-14 bg-cream rounded-lg overflow-hidden flex-shrink-0">
                            {product.images[0] ? (
                              <Image
                                src={product.images[0].url}
                                alt={product.name}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-primary-300">
                                <ImageIcon className="w-6 h-6" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-primary line-clamp-1">
                              {product.name}
                            </p>
                            <p className="text-sm text-primary-500">
                              /{product.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-primary-600">
                        {product.skus.length} 个 SKU
                      </td>
                      <td className="px-6 py-4 text-sm text-primary-600">
                        {formatPrice(product.basePrice)}
                      </td>
                      <td className="px-6 py-4 text-sm text-primary-500">
                        {formatDate(product.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => handleDelete(product.slug)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
