import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { slugifyHeadline } from "@/lib/utils";

function ensureUniqueSlug(desired: string): string {
  const db = getDb();
  const base = slugifyHeadline(desired);
  let candidate = base;
  let counter = 2;
  while (true) {
    const existing = db
      .prepare("SELECT id FROM articles WHERE slug = ?")
      .get(candidate) as { id: number } | undefined;
    if (!existing) return candidate;
    candidate = `${base}-${counter}`;
    counter++;
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const itemId = Number(id);
  const db = getDb();

  const item = db
    .prepare("SELECT * FROM discovered_news WHERE id = ?")
    .get(itemId) as
    | {
        id: number;
        title: string;
        summary: string;
        source_name: string;
        source_url: string;
        original_published_at: string | null;
        image_url: string;
        district_id: number | null;
        category_id: number | null;
        verification_status: "confirmed" | "developing";
        approval_status: string;
      }
    | undefined;

  if (!item) {
    return NextResponse.json({ error: "डिस्कवर्ड समाचार नहीं मिला।" }, { status: 404 });
  }

  try {
    const body = (await request.json()) as {
      action?: "publish" | "draft" | "reject";
      title?: string;
      subtitle?: string;
      content?: string;
      category_id?: number;
      district_id?: number | null;
      featured_image?: string;
      author_name?: string;
      source_name?: string;
      source_url?: string;
      verification_status?: "confirmed" | "developing";
      is_featured?: boolean;
      is_trending?: boolean;
      youtube_url?: string;
      tags?: string;
    };

    const action = body.action || "reject";
    const nowIso = new Date().toISOString();

    if (action === "reject") {
      db.prepare(
        "UPDATE discovered_news SET approval_status = 'rejected', reviewed_at = ?, reviewed_by = ? WHERE id = ?"
      ).run(nowIso, session.username, itemId);
      return NextResponse.json({ ok: true, approval_status: "rejected" });
    }

    const title = (body.title ?? item.title).trim();
    const subtitle = (body.subtitle ?? item.summary).trim();
    const sourceName = (body.source_name ?? item.source_name).trim();
    const sourceUrl = (body.source_url ?? item.source_url).trim();
    const verificationStatus =
      body.verification_status === "developing" || body.verification_status === "confirmed"
        ? body.verification_status
        : item.verification_status;

    const categoryId = Number(body.category_id ?? item.category_id) || 1;
    const catRow = db.prepare("SELECT slug FROM categories WHERE id = ?").get(categoryId) as
      | { slug: string }
      | undefined;
    const catFallbackImgMap: Record<string, string> = {
      rajniti: "/images/demo/politics.svg",
      apradh: "/images/demo/crime.svg",
      "sarkari-yojanaen": "/images/demo/national.svg",
      shiksha: "/images/demo/education.svg",
      rojgar: "/images/demo/education.svg",
      vyapar: "/images/demo/business.svg",
      khel: "/images/demo/sports.svg",
      "dharmik-sanskritik": "/images/demo/entertainment.svg",
      "jan-samasyayen": "/images/demo/local.svg",
      "sadak-vikas": "/images/demo/local.svg",
    };
    const defaultImg =
      (catRow?.slug && catFallbackImgMap[catRow.slug]) || "/images/demo/default-news.svg";
    const districtId =
      body.district_id !== undefined
        ? body.district_id && Number(body.district_id) > 0
          ? Number(body.district_id)
          : null
        : item.district_id;

    // Build editorial content with clear source attribution (never copying full copyrighted articles)
    const contentText = (body.content || "").trim() || [
      subtitle || title,
      sourceName
        ? `स्रोत संदर्भ: ${sourceName}${
            item.original_published_at
              ? ` (मूल प्रकाशन: ${new Date(item.original_published_at).toLocaleString("hi-IN", { timeZone: "Asia/Kolkata" })})`
              : ""
          }`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const articleStatus = action === "publish" ? "published" : "draft";
    const publishedAt = articleStatus === "published" ? nowIso : null;
    const slug = ensureUniqueSlug(title);

    const res = db
      .prepare(
        `INSERT INTO articles (
          slug, title, subtitle, content, featured_image, image_caption,
          category_id, district_id, author_name, source_name, source_url,
          original_published_at, verification_status, status, published_at,
          is_featured, is_trending, youtube_url, tags, meta_title, meta_description,
          is_demo, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
      )
      .run(
        slug,
        title,
        subtitle,
        contentText,
        (body.featured_image ?? item.image_url).trim() || defaultImg,
        sourceName ? `स्रोत: ${sourceName}` : "",
        categoryId,
        districtId,
        (body.author_name || "").trim() || session.displayName,
        sourceName,
        sourceUrl,
        item.original_published_at,
        verificationStatus,
        articleStatus,
        publishedAt,
        body.is_featured ? 1 : 0,
        body.is_trending ? 1 : 0,
        (body.youtube_url || "").trim(),
        (body.tags || "").trim(),
        title,
        subtitle,
        nowIso,
        nowIso
      );

    const articleId = Number(res.lastInsertRowid);

    db.prepare(
      `UPDATE discovered_news
       SET approval_status = 'approved',
           approved_article_id = ?,
           reviewed_at = ?,
           reviewed_by = ?,
           district_id = ?,
           category_id = ?
       WHERE id = ?`
    ).run(articleId, nowIso, session.username, districtId, categoryId, itemId);

    return NextResponse.json({
      ok: true,
      approval_status: "approved",
      article_id: articleId,
      slug,
      article_status: articleStatus,
    });
  } catch (err) {
    console.error("POST /api/admin/discovery/[id] error:", err);
    return NextResponse.json(
      { error: "स्वीकृति प्रक्रिया में त्रुटि।" },
      { status: 500 }
    );
  }
}
