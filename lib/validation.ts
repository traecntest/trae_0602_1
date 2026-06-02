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

export const productSchema = z.object({
  name: z.string().min(2, "商品名称至少2个字符"),
  slug: z.string().min(2, "商品URL标识至少2个字符"),
  description: z.string().optional(),
  basePrice: z.number().positive("基础价格必须大于0"),
});

export const cmsPageSchema = z.object({
  title: z.string().min(2, "页面标题至少2个字符"),
  content: z.string().optional(),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type CartItemInput = z.infer<typeof cartItemSchema>;
export type OrderStatusInput = z.infer<typeof orderStatusSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CmsPageInput = z.infer<typeof cmsPageSchema>;
