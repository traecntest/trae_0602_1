import { NextResponse } from "next/server";
import { processPayment } from "@/services/orderService";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const success = await processPayment(params.id);

    if (!success) {
      return NextResponse.json(
        { success: false, error: "Payment failed. Order may not be in pending status." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, message: "Payment successful" });
  } catch (error) {
    console.error("Payment processing failed:", error);
    return NextResponse.json(
      { success: false, error: "Payment processing failed" },
      { status: 500 }
    );
  }
}
