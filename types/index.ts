export type OrderStatus =
  | "pending"
  | "paid"
  | "shipped"
  | "completed"
  | "returned"
  | "cancelled";

export interface ProductAttribute {
  id: string;
  name: string;
  value: string;
}

export interface SKU {
  id: string;
  skuCode: string;
  price: number;
  stock: number;
  attributes: ProductAttribute[];
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  basePrice: number;
  images: { url: string; sortOrder: number }[];
  skus: SKU[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  skuId: string;
  productId: string;
  productName: string;
  productImage: string;
  skuCode: string;
  price: number;
  quantity: number;
  attributes: Record<string, string>;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  zipCode?: string;
}

export interface OrderItem {
  id: string;
  skuId: string;
  productName: string;
  productImage: string;
  skuCode: string;
  price: number;
  quantity: number;
  attributes: Record<string, string>;
}

export interface Order {
  id: string;
  orderNo: string;
  status: OrderStatus;
  subtotal: number;
  shipping: number;
  total: number;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CMSPage {
  id: string;
  slug: string;
  title: string;
  content: string | null;
  updatedAt: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "待支付",
  paid: "已支付",
  shipped: "已发货",
  completed: "已完成",
  returned: "已退货",
  cancelled: "已取消",
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  paid: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
  returned: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800",
};
