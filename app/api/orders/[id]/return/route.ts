import { NextResponse } from "next/server";
import { requestReturn } from "@/services/orderService";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const success = await requestReturn(params.id);

    if (!success) {
      return NextResponse.json(
        { success: false, error: "Return request failed. Order must be completed to request a return." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, message: "Return request submitted" });
  } catch (error) {
    console.error("Return request failed:", error);
    return NextResponse.json(
      { success: false, error: "Return request failed" },
      { status: 500 }
    );
  }
}
