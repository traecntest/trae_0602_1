import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return `¥${price.toFixed(2)}`;
}

export function generateOrderNo(): string {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD${timestamp}${random}`;
}

export function calculateShipping(subtotal: number): number {
  if (subtotal >= 299) return 0;
  if (subtotal >= 199) return 9.9;
  return 15.0;
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getAttributeMap(
  attributes: { name: string; value: string }[]
): Record<string, string> {
  return attributes.reduce((acc, attr) => {
    acc[attr.name] = attr.value;
    return acc;
  }, {} as Record<string, string>);
}

export function formatAttributes(attributes: Record<string, string>): string {
  return Object.entries(attributes)
    .map(([key, value]) => `${key === "size" ? "尺寸" : key === "color" ? "颜色" : key}: ${value}`)
    .join(" / ");
}

export function parseCmsContent(content: string | null | undefined): any {
  if (!content) return {};
  try {
    return JSON.parse(content);
  } catch {
    return { content };
  }
}
