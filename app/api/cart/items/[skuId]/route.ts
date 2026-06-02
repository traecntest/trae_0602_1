import { NextResponse } from "next/server";
import { updateCartItemQuantity, removeFromCart } from "@/services/cartService";
import { getSessionId } from "@/lib/session";
import { cartItemSchema } from "@/lib/validation";

export async function PUT(
  request: Request,
  { params }: { params: { skuId: string } }
) {
  try {
    const body = await request.json();
    const validated = cartItemSchema.omit({ skuId: true }).safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.errors[0].message },
        { status: 400 }
      );
    }

    const sessionId = getSessionId();
    const success = await updateCartItemQuantity(
      sessionId,
      params.skuId,
      validated.data.quantity
    );

    if (!success) {
      return NextResponse.json(
        { success: false, error: "Failed to update quantity" },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update cart item:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update cart item" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { skuId: string } }
) {
  try {
    const sessionId = getSessionId();
    const success = await removeFromCart(sessionId, params.skuId);

    if (!success) {
      return NextResponse.json(
        { success: false, error: "Item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to remove item from cart:", error);
    return NextResponse.json(
      { success: false, error: "Failed to remove item from cart" },
      { status: 500 }
    );
  }
}
