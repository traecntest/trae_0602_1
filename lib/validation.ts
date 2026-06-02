import { z } from "zod";

export const shippingAddressSchema = z.object({
  name: z.string().min(2, "收货人姓名至少2个字符"),
  phone: z.string().regex(/^1[3-9]\d{9}$/, "请输入有效的手机号"),
  address: z.string().min(5, "详细地址至少5个字符"),
  city: z.string().min(2, "请输入城市"),
  province: z.string().min(2, "请输入省份"),
  zipCode: z.string().regex(/^\d{6}$/, "请输入有效的邮政编码").optional().or(z.literal("")),
});

export const cartItemSchema = z.object({
  skuId: z.string(),
  quantity: z.number().int().min(1, "数量至少为1"),
});

export const orderStatusSchema = z.enum([
  "pending",
  "paid",
  "shipped",
  "completed",
  "returned",
  "cancelled",
]);

export const skuAttributeSchema = z.object({
  name: z.string().min(1, "属性名不能为空"),
  value: z.string().min(1, "属性值不能为空"),
});

export const skuCreateSchema = z.object({
  skuCode: z.string().min(2, "SKU编码至少2个字符"),
  price: z.number().positive("SKU价格必须大于0"),
  stock: z.number().int().min(0, "库存不能为负数"),
  attributes: z.array(skuAttributeSchema).min(1, "至少需要一个属性"),
});

export const productImageSchema = z.object({
  url: z.string().url("请输入有效的图片URL"),
  sortOrder: z.number().int().min(0).default(0),
});

export const productSchema = z.object({
  name: z.string().min(2, "商品名称至少2个字符"),
  slug: z.string().min(2, "商品URL标识至少2个字符"),
  description: z.string().optional(),
  basePrice: z.number().positive("基础价格必须大于0"),
  images: z.array(productImageSchema).min(1, "至少需要一张图片"),
  skus: z.array(skuCreateSchema).min(1, "至少需要一个SKU"),
});

export const productUpdateSchema = z.object({
  name: z.string().min(2, "商品名称至少2个字符").optional(),
  slug: z.string().min(2, "商品URL标识至少2个字符").optional(),
  description: z.string().optional(),
  basePrice: z.number().positive("基础价格必须大于0").optional(),
  images: z.array(productImageSchema).optional(),
  skus: z.array(skuCreateSchema).optional(),
});

export type SKUAttributeInput = z.infer<typeof skuAttributeSchema>;
export type SKUCreateInput = z.infer<typeof skuCreateSchema>;
export type ProductImageInput = z.infer<typeof productImageSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;

export const cmsPageSchema = z.object({
  title: z.string().min(2, "页面标题至少2个字符"),
  content: z.string().optional(),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type CartItemInput = z.infer<typeof cartItemSchema>;
export type OrderStatusInput = z.infer<typeof orderStatusSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CmsPageInput = z.infer<typeof cmsPageSchema>;
