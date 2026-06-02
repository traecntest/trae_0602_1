import { NextResponse } from "next/server";
import { getAllProducts } from "@/services/productService";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validation";

export async function GET() {
  try {
    const products = await getAllProducts();
    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    console.error("Failed to get products:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get products" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = productSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.errors[0].message },
        { status: 400 }
      );
    }

    const { name, slug, description, basePrice, images, skus } = validated.data;

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        basePrice,
        images: {
          create: images.map((img) => ({
            url: img.url,
            sortOrder: img.sortOrder,
          })),
        },
        skus: {
          create: skus.map((sku) => ({
            skuCode: sku.skuCode,
            price: sku.price,
            stock: sku.stock,
            attributes: {
              create: sku.attributes.map((attr) => ({
                name: attr.name,
                value: attr.value,
              })),
            },
          })),
        },
      },
      include: {
        images: true,
        skus: { include: { attributes: true } },
      },
    });

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error("Failed to create product:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create product" },
      { status: 500 }
    );
  }
}
