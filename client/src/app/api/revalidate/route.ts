import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

interface RevalidateBody {
  type?: string;
  slug?: string;
  categorySlug?: string;
  tags?: string[];
}

export async function POST(request: Request) {
  const expectedSecret = process.env.REVALIDATE_SECRET?.trim();
  const receivedSecret = request.headers.get("x-revalidate-secret")?.trim();

  if (!expectedSecret || !receivedSecret || receivedSecret !== expectedSecret) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  let body: RevalidateBody = {};
  try {
    body = (await request.json()) as RevalidateBody;
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const tagsToRevalidate = new Set<string>(
    body.type === "podcast" ? ["podcasts"] : ["articles"],
  );
  if (body.categorySlug) {
    tagsToRevalidate.add(`category:${body.categorySlug}`);
  }
  if (body.slug) {
    tagsToRevalidate.add(
      body.type === "podcast"
        ? `podcast:${body.slug}`
        : `article:${body.slug}`,
    );
  }
  if (Array.isArray(body.tags)) {
    for (const tag of body.tags) {
      if (typeof tag === "string" && tag.trim()) {
        tagsToRevalidate.add(tag.trim());
      }
    }
  }

  for (const tag of tagsToRevalidate) {
    revalidateTag(tag, "max");
  }

  return NextResponse.json({ revalidated: true });
}
