import { NextResponse } from "next/server";
import { getCmsPage, updateCmsPage } from "@/services/cmsService";
import { cmsPageSchema } from "@/lib/validation";

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const page = await getCmsPage(params.slug);
    if (!page) {
      return NextResponse.json(
        { success: false, error: "Page not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: page });
  } catch (error) {
    console.error("Failed to get CMS page:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get CMS page" },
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
    const validated = cmsPageSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.errors[0].message },
        { status: 400 }
      );
    }

    const page = await updateCmsPage(
      params.slug,
      validated.data.title,
      validated.data.content || ""
    );

    return NextResponse.json({ success: true, data: page });
  } catch (error) {
    console.error("Failed to update CMS page:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update CMS page" },
      { status: 500 }
    );
  }
}
