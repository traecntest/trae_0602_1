import { NextResponse } from "next/server";
import { addToCart } from "@/services/cartService";
import { getSessionId } from "@/lib/session";
import { cartItemSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = cartItemSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.errors[0].message },
        { status: 400 }
      );
    }

    const sessionId = getSessionId();
    const success = await addToCart(
      sessionId,
      validated.data.skuId,
      validated.data.quantity
    );

    if (!success) {
      return NextResponse.json(
        { success: false, error: "Insufficient stock or invalid SKU" },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to add item to cart:", error);
    return NextResponse.json(
      { success: false, error: "Failed to add item to cart" },
      { status: 500 }
    );
  }
}
