import { NextResponse } from "next/server";
import { getOrders, createOrder } from "@/services/orderService";
import { getCart } from "@/services/cartService";
import { getSessionId } from "@/lib/session";
import { shippingAddressSchema } from "@/lib/validation";

export async function GET() {
  try {
    const orders = await getOrders();
    return NextResponse.json({ success: true, data: orders });
  } catch (error) {
    console.error("Failed to get orders:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = shippingAddressSchema.safeParse(body.shippingAddress);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.errors[0].message },
        { status: 400 }
      );
    }

    const sessionId = getSessionId();
    const cart = await getCart(sessionId);

    if (cart.items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Cart is empty" },
        { status: 400 }
      );
    }

    const order = await createOrder(
      sessionId,
      validated.data,
      cart.items,
      cart.subtotal,
      cart.shipping,
      cart.total
    );

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Failed to create order. Some items may be out of stock." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    console.error("Failed to create order:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create order" },
      { status: 500 }
    );
  }
}
