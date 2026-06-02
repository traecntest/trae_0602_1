import { prisma } from "@/lib/prisma";
import { Product, SKU } from "@/types";
import { getAttributeMap } from "@/lib/utils";

export async function getAllProducts(): Promise<Product[]> {
  const products = await prisma.product.findMany({
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      skus: {
        include: {
          attributes: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    basePrice: Number(p.basePrice),
    images: p.images.map((img) => ({
      url: img.url,
      sortOrder: img.sortOrder,
    })),
    skus: p.skus.map((sku) => ({
      id: sku.id,
      skuCode: sku.skuCode,
      price: Number(sku.price),
      stock: sku.stock,
      attributes: sku.attributes.map((attr) => ({
        id: attr.id,
        name: attr.name,
        value: attr.value,
      })),
    })),
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      skus: {
        include: {
          attributes: true,
        },
      },
    },
  });

  if (!product) return null;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    basePrice: Number(product.basePrice),
    images: product.images.map((img) => ({
      url: img.url,
      sortOrder: img.sortOrder,
    })),
    skus: product.skus.map((sku) => ({
      id: sku.id,
      skuCode: sku.skuCode,
      price: Number(sku.price),
      stock: sku.stock,
      attributes: sku.attributes.map((attr) => ({
        id: attr.id,
        name: attr.name,
        value: attr.value,
      })),
    })),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

export async function getSKUById(skuId: string): Promise<(SKU & { product: { id: string; name: string; images: { url: string }[] } }) | null> {
  const sku = await prisma.sKU.findUnique({
    where: { id: skuId },
    include: {
      attributes: true,
      product: {
        include: {
          images: { take: 1, orderBy: { sortOrder: "asc" } },
        },
      },
    },
  });

  if (!sku) return null;

  return {
    id: sku.id,
    skuCode: sku.skuCode,
    price: Number(sku.price),
    stock: sku.stock,
    attributes: sku.attributes.map((attr) => ({
      id: attr.id,
      name: attr.name,
      value: attr.value,
    })),
    product: {
      id: sku.product.id,
      name: sku.product.name,
      images: sku.product.images.map((img) => ({ url: img.url })),
    },
  };
}

export function getAvailableAttributes(skus: SKU[]): Record<string, string[]> {
  const attributes: Record<string, Set<string>> = {};

  skus.forEach((sku) => {
    sku.attributes.forEach((attr) => {
      if (!attributes[attr.name]) {
        attributes[attr.name] = new Set();
      }
      attributes[attr.name].add(attr.value);
    });
  });

  const result: Record<string, string[]> = {};
  for (const [name, values] of Object.entries(attributes)) {
    result[name] = Array.from(values);
  }

  return result;
}

export function findSKUByAttributes(
  skus: SKU[],
  selectedAttrs: Record<string, string>
): SKU | null {
  for (const sku of skus) {
    const attrMap = getAttributeMap(sku.attributes);
    const matches = Object.entries(selectedAttrs).every(
      ([key, value]) => attrMap[key] === value
    );
    if (matches) return sku;
  }
  return null;
}

export async function updateStock(skuId: string, quantity: number): Promise<void> {
  await prisma.sKU.update({
    where: { id: skuId },
    data: { stock: { decrement: quantity } },
  });
}
