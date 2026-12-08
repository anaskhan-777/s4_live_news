import { NextRequest, NextResponse } from "next/server";
import { getPublishedArticles } from "@/lib/queries";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(30, Math.max(1, Number(searchParams.get("limit") || 6)));
    const offset = Math.max(0, Number(searchParams.get("offset") || 0));
    const categorySlug = searchParams.get("category") || undefined;
    const districtSlug = searchParams.get("district") || undefined;
    const search = searchParams.get("search") || undefined;
    const excludeParam = searchParams.get("exclude") || "";
    const excludeIds = excludeParam
      ? excludeParam
          .split(",")
          .map((n) => Number(n.trim()))
          .filter((n) => Number.isFinite(n) && n > 0)
      : undefined;

    const result = getPublishedArticles({
      limit,
      offset,
      categorySlug,
      districtSlug,
      search,
      excludeIds,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("GET /api/articles error:", err);
    return NextResponse.json({ error: "समाचार लोड करने में त्रुटि हुई।" }, { status: 500 });
  }
}
