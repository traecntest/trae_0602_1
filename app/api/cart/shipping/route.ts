import { NextResponse } from "next/server";
import { calculateShipping } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const { subtotal } = await request.json();

    if (typeof subtotal !== "number" || subtotal < 0) {
      return NextResponse.json(
        { success: false, error: "Invalid subtotal" },
        { status: 400 }
      );
    }

    const shipping = calculateShipping(subtotal);
    return NextResponse.json({ success: true, data: { shipping } });
  } catch (error) {
    console.error("Failed to calculate shipping:", error);
    return NextResponse.json(
      { success: false, error: "Failed to calculate shipping" },
      { status: 500 }
    );
  }
}
