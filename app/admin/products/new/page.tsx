"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Package,
  Image as ImageIcon,
  Tag,
  Loader2,
} from "lucide-react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { z } from "zod";
import { productSchema, ProductInput } from "@/lib/validation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

type ProductFormData = z.infer<typeof productSchema>;

export default function NewProductPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isValid },
    setValue,
    trigger,
    clearErrors,
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      basePrice: 0,
      images: [{ url: "", sortOrder: 0 }],
      skus: [
        {
          skuCode: "",
          price: 0,
          stock: 0,
          attributes: [{ name: "size", value: "" }],
        },
      ],
    },
    mode: "onBlur",
  });

  const {
    fields: imageFields,
    append: appendImage,
    remove: removeImage,
  } = useFieldArray({
    control,
    name: "images",
  });

  const {
    fields: skuFields,
    append: appendSku,
    remove: removeSku,
  } = useFieldArray({
    control,
    name: "skus",
  });

  const handleSubmitForm = async () => {
    setError(null);

    const isFormValid = await trigger();
    if (!isFormValid) {
      setError("请检查表单中的错误后再提交");
      const firstErrorField = document.querySelector("[aria-invalid='true']");
      if (firstErrorField) {
        firstErrorField.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    if (!isValid) {
      setError("表单验证未通过，请检查所有必填项");
      return;
    }

    await handleSubmit(onSubmit)();
  };

  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();

      if (result.success) {
        router.push("/admin/products");
        return;
      }

      setError(result.error || "创建商品失败");
    } catch (err) {
      setError("网络错误，请稍后重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  const addSku = () => {
    appendSku({
      skuCode: "",
      price: 0,
      stock: 0,
      attributes: [{ name: "size", value: "" }],
    });
  };

  const addAttribute = (skuIndex: number) => {
    const currentSku = skuFields[skuIndex];
    const currentAttrs = currentSku.attributes || [];
    const newAttributes = [
      ...currentAttrs,
      { name: "color", value: "" },
    ];
    setValue(`skus.${skuIndex}.attributes`, newAttributes as any);
  };

  const removeAttribute = (skuIndex: number, attrIndex: number) => {
    const currentSku = skuFields[skuIndex];
    const currentAttrs = currentSku.attributes || [];
    if (currentAttrs.length <= 1) return;
    const newAttributes = currentAttrs.filter((_, i) => i !== attrIndex);
    setValue(`skus.${skuIndex}.attributes`, newAttributes as any);
  };

  const autoGenerateSlug = (name: string) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setValue("slug", slug);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-4 mb-8">
          <Link href="/admin/products">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回商品列表
            </Button>
          </Link>
          <h1 className="font-display text-3xl font-bold text-primary flex items-center gap-3">
            <Package className="w-8 h-8" />
            添加商品
          </h1>
        </div>

        <form className="space-y-8">
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-primary-100 p-6">
            <h2 className="font-display text-xl font-bold text-primary mb-6 flex items-center gap-2">
              <Tag className="w-5 h-5 text-accent" />
              基本信息
            </h2>
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Input
                    label="商品名称 *"
                    placeholder="请输入商品名称"
                    {...register("name")}
                    error={errors.name?.message}
                    onBlur={(e) => {
                      if (!e.target.value) return;
                      autoGenerateSlug(e.target.value);
                    }}
                  />
                </div>
                <div>
                  <Input
                    label="URL 标识 (slug) *"
                    placeholder="例如：cotton-t-shirt"
                    {...register("slug")}
                    error={errors.slug?.message}
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="基础价格 (元) *"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...register("basePrice", { valueAsNumber: true })}
                  error={errors.basePrice?.message}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-2">
                  商品描述
                </label>
                <textarea
                  className="w-full px-4 py-3 border border-primary-200 rounded-lg focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all min-h-[120px] resize-y"
                  placeholder="请输入商品描述..."
                  {...register("description")}
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-primary-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold text-primary flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-accent" />
                商品图片
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  appendImage({ url: "", sortOrder: imageFields.length })
                }
              >
                <Plus className="w-4 h-4 mr-2" />
                添加图片
              </Button>
            </div>
            <div className="space-y-4">
              {imageFields.map((field, index) => (
                <motion.div
                  key={field.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-start gap-4"
                >
                  <div className="flex-1">
                    <Input
                      label={`图片 ${index + 1} URL *`}
                      placeholder="https://example.com/image.jpg"
                      {...register(`images.${index}.url`)}
                      error={errors.images?.[index]?.url?.message}
                    />
                  </div>
                  <input
                    type="hidden"
                    {...register(`images.${index}.sortOrder`, {
                      valueAsNumber: true,
                    })}
                  />
                  {imageFields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="mt-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => removeImage(index)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-primary-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold text-primary flex items-center gap-2">
                <Tag className="w-5 h-5 text-accent" />
                SKU 规格
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addSku}
              >
                <Plus className="w-4 h-4 mr-2" />
                添加 SKU
              </Button>
            </div>
            <div className="space-y-6">
              {skuFields.map((field, skuIndex) => (
                <motion.div
                  key={field.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border border-primary-200 rounded-xl p-6 bg-cream/30"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-primary">
                      SKU {skuIndex + 1}
                    </h3>
                    {skuFields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => removeSku(skuIndex)}
                      >
                        <Trash2 className="w-4 h-4" />
                        删除 SKU
                      </Button>
                    )}
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <Input
                      label="SKU 编码 *"
                      placeholder="例如：TS-S-RED"
                      {...register(`skus.${skuIndex}.skuCode`)}
                      error={errors.skus?.[skuIndex]?.skuCode?.message}
                    />
                    <Input
                      label="价格 (元) *"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      {...register(`skus.${skuIndex}.price`, {
                        valueAsNumber: true,
                      })}
                      error={errors.skus?.[skuIndex]?.price?.message}
                    />
                    <Input
                      label="库存 *"
                      type="number"
                      min="0"
                      placeholder="0"
                      {...register(`skus.${skuIndex}.stock`, {
                        valueAsNumber: true,
                      })}
                      error={errors.skus?.[skuIndex]?.stock?.message}
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-medium text-primary">
                        属性
                      </p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => addAttribute(skuIndex)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        添加属性
                      </Button>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      {(field.attributes || []).map(
                        (attr: any, attrIndex: number) => (
                          <div
                            key={attrIndex}
                            className="flex items-end gap-2"
                          >
                            <div className="flex-1">
                              <label className="block text-sm font-medium text-primary mb-1">
                                属性名
                              </label>
                              <select
                                className="w-full px-3 py-2 border border-primary-200 rounded-lg focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all bg-white"
                                {...register(
                                  `skus.${skuIndex}.attributes.${attrIndex}.name`
                                )}
                              >
                                <option value="size">尺寸 (size)</option>
                                <option value="color">颜色 (color)</option>
                                <option value="weight">重量 (weight)</option>
                                <option value="material">材质 (material)</option>
                              </select>
                            </div>
                            <div className="flex-1">
                              <Input
                                label="属性值 *"
                                placeholder="例如：M、红色"
                                {...register(
                                  `skus.${skuIndex}.attributes.${attrIndex}.value`
                                )}
                                error={
                                  errors.skus?.[skuIndex]?.attributes?.[
                                    attrIndex
                                  ]?.value?.message
                                }
                              />
                            </div>
                            {field.attributes &&
                              field.attributes.length > 1 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="mb-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                                  onClick={() =>
                                    removeAttribute(skuIndex, attrIndex)
                                  }
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-4 pb-8">
            <Link href="/admin/products">
              <Button variant="outline" size="lg" type="button">
                取消
              </Button>
            </Link>
            <Button
              variant="accent"
              size="lg"
              type="button"
              isLoading={isSubmitting}
              onClick={handleSubmitForm}
            >
              <Save className="w-5 h-5 mr-2" />
              保存商品
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
