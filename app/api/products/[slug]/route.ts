import { NextResponse } from "next/server";
import { getProductBySlug } from "@/services/productService";
import { prisma } from "@/lib/prisma";
import { productUpdateSchema } from "@/lib/validation";

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const product = await getProductBySlug(params.slug);
    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error("Failed to get product:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get product" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const body = await request.json();
    const validated = productUpdateSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.errors[0].message },
        { status: 400 }
      );
    }

    const { name, slug, description, basePrice, images, skus } = validated.data;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) updateData.slug = slug;
    if (description !== undefined) updateData.description = description;
    if (basePrice !== undefined) updateData.basePrice = basePrice;

    if (images !== undefined) {
      updateData.images = {
        deleteMany: {},
        create: images.map((img) => ({
          url: img.url,
          sortOrder: img.sortOrder,
        })),
      };
    }

    if (skus !== undefined) {
      updateData.skus = {
        deleteMany: {},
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
      };
    }

    const product = await prisma.product.update({
      where: { slug: params.slug },
      data: updateData,
      include: {
        images: true,
        skus: { include: { attributes: true } },
      },
    });

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error("Failed to update product:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    await prisma.product.delete({
      where: { slug: params.slug },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete product:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
