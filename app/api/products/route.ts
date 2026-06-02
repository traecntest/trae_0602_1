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

    const product = await prisma.product.create({
      data: validated.data,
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
