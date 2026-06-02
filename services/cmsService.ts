import { prisma } from "@/lib/prisma";
import { CMSPage } from "@/types";

export async function getCmsPage(slug: string): Promise<CMSPage | null> {
  const page = await prisma.cmsPage.findUnique({
    where: { slug },
  });

  if (!page) return null;

  return {
    id: page.id,
    slug: page.slug,
    title: page.title,
    content: page.content,
    updatedAt: page.updatedAt,
  };
}

export async function getAllCmsPages(): Promise<CMSPage[]> {
  const pages = await prisma.cmsPage.findMany({
    orderBy: { slug: "asc" },
  });

  return pages.map((page) => ({
    id: page.id,
    slug: page.slug,
    title: page.title,
    content: page.content,
    updatedAt: page.updatedAt,
  }));
}

export async function updateCmsPage(
  slug: string,
  title: string,
  content: string
): Promise<CMSPage | null> {
  const page = await prisma.cmsPage.upsert({
    where: { slug },
    update: { title, content },
    create: { slug, title, content },
  });

  return {
    id: page.id,
    slug: page.slug,
    title: page.title,
    content: page.content,
    updatedAt: page.updatedAt,
  };
}

export function parseCmsContent(content: string | null | undefined): any {
  if (!content) return {};
  try {
    return JSON.parse(content);
  } catch {
    return { content };
  }
}
