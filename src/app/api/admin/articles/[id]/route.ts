import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getArticleById } from "@/lib/queries";
import { slugifyHeadline } from "@/lib/utils";

function ensureUniqueSlug(desired: string, excludeId: number): string {
  const db = getDb();
  const base = slugifyHeadline(desired);
  let candidate = base;
  let counter = 2;
  while (true) {
    const existing = db
      .prepare("SELECT id FROM articles WHERE slug = ? AND id != ?")
      .get(candidate, excludeId) as { id: number } | undefined;
    if (!existing) return candidate;
    candidate = `${base}-${counter}`;
    counter++;
  }
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const article = getArticleById(Number(id));
  if (!article) {
    return NextResponse.json({ error: "समाचार नहीं मिला।" }, { status: 404 });
  }
  return NextResponse.json({ article });
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const articleId = Number(id);
  const existing = getArticleById(articleId);
  if (!existing) {
    return NextResponse.json({ error: "समाचार नहीं मिला।" }, { status: 404 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      slug?: string;
      subtitle?: string;
      content?: string;
      featured_image?: string;
      image_caption?: string;
      category_id?: number;
      district_id?: number | null;
      author_name?: string;
      source_name?: string;
      source_url?: string;
      original_published_at?: string | null;
      verification_status?: "confirmed" | "developing";
      status?: "draft" | "published" | "scheduled";
      scheduled_at?: string | null;
      is_featured?: boolean;
      is_trending?: boolean;
      youtube_url?: string;
      tags?: string;
      meta_title?: string;
      meta_description?: string;
      is_demo?: boolean;
    };

    const title = (body.title ?? existing.title).trim();
    const content = (body.content ?? existing.content).trim();
    const categoryId = Number(body.category_id ?? existing.category_id);
    const districtId =
      body.district_id !== undefined
        ? body.district_id && Number(body.district_id) > 0
          ? Number(body.district_id)
          : null
        : existing.district_id;

    if (!title || !content || !Number.isFinite(categoryId) || categoryId <= 0) {
      return NextResponse.json({ error: "शीर्षक, श्रेणी और विवरण आवश्यक हैं।" }, { status: 400 });
    }

    const status =
      body.status && ["draft", "published", "scheduled"].includes(body.status)
        ? body.status
        : existing.status;

    const verificationStatus =
      body.verification_status === "developing" || body.verification_status === "confirmed"
        ? body.verification_status
        : existing.verification_status || "confirmed";

    const nowIso = new Date().toISOString();
    let publishedAt = existing.published_at;
    let scheduledAt = existing.scheduled_at;

    if (status === "published") {
      if (!publishedAt) publishedAt = nowIso;
      scheduledAt = null;
    } else if (status === "scheduled") {
      if (!body.scheduled_at && !existing.scheduled_at) {
        return NextResponse.json({ error: "शेड्यूल दिनांक और समय चुनें।" }, { status: 400 });
      }
      const parsed = new Date(body.scheduled_at || existing.scheduled_at || "");
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json({ error: "अमान्य शेड्यूल दिनांक/समय।" }, { status: 400 });
      }
      scheduledAt = parsed.toISOString();
      publishedAt = null;
    } else {
      publishedAt = null;
      scheduledAt = null;
    }

    const slugInput = (body.slug ?? existing.slug).trim() || title;
    const slug = slugInput === existing.slug ? existing.slug : ensureUniqueSlug(slugInput, articleId);

    const db = getDb();
    db.prepare(
      `UPDATE articles SET
        slug = ?, title = ?, subtitle = ?, content = ?, featured_image = ?, image_caption = ?,
        category_id = ?, district_id = ?, author_name = ?, source_name = ?, source_url = ?,
        original_published_at = ?, verification_status = ?, status = ?, published_at = ?, scheduled_at = ?,
        is_featured = ?, is_trending = ?, youtube_url = ?, tags = ?, meta_title = ?, meta_description = ?,
        is_demo = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      slug,
      title,
      (body.subtitle ?? existing.subtitle).trim(),
      content,
      (body.featured_image ?? existing.featured_image).trim() || "/images/demo/default-news.svg",
      (body.image_caption ?? existing.image_caption).trim(),
      categoryId,
      districtId,
      (body.author_name ?? existing.author_name).trim() || session.displayName,
      (body.source_name ?? existing.source_name).trim(),
      (body.source_url ?? existing.source_url).trim(),
      body.original_published_at !== undefined
        ? body.original_published_at
        : existing.original_published_at,
      verificationStatus,
      status,
      publishedAt,
      scheduledAt,
      typeof body.is_featured === "boolean" ? (body.is_featured ? 1 : 0) : existing.is_featured,
      typeof body.is_trending === "boolean" ? (body.is_trending ? 1 : 0) : existing.is_trending,
      (body.youtube_url ?? existing.youtube_url).trim(),
      (body.tags ?? existing.tags).trim(),
      (body.meta_title ?? existing.meta_title).trim() || title,
      (body.meta_description ?? existing.meta_description).trim(),
      typeof body.is_demo === "boolean" ? (body.is_demo ? 1 : 0) : 0,
      nowIso,
      articleId
    );

    return NextResponse.json({ ok: true, id: articleId, slug });
  } catch (err) {
    console.error("PUT /api/admin/articles/[id] error:", err);
    return NextResponse.json({ error: "समाचार अपडेट करने में त्रुटि।" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();
  const res = db.prepare("DELETE FROM articles WHERE id = ?").run(Number(id));
  if (Number(res.changes) === 0) {
    return NextResponse.json({ error: "समाचार नहीं मिला।" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
