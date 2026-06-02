import { NextResponse } from "next/server";
import { getCart, clearCart } from "@/services/cartService";
import { getSessionId, getSessionIdFromCookies } from "@/lib/session";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const sessionId = getSessionId();
    const cart = await getCart(sessionId);
    return NextResponse.json({ success: true, data: cart });
  } catch (error) {
    console.error("Failed to get cart:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get cart" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const sessionId = getSessionId();
    await clearCart(sessionId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to clear cart:", error);
    return NextResponse.json(
      { success: false, error: "Failed to clear cart" },
      { status: 500 }
    );
  }
}
