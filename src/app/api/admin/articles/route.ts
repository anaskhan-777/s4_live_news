import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { publishDueScheduledArticles } from "@/lib/queries";
import { slugifyHeadline } from "@/lib/utils";

function ensureUniqueSlug(desired: string, excludeId?: number): string {
  const db = getDb();
  const base = slugifyHeadline(desired);
  let candidate = base;
  let counter = 2;

  while (true) {
    const existing = excludeId
      ? (db.prepare("SELECT id FROM articles WHERE slug = ? AND id != ?").get(candidate, excludeId) as { id: number } | undefined)
      : (db.prepare("SELECT id FROM articles WHERE slug = ?").get(candidate) as { id: number } | undefined);
    if (!existing) return candidate;
    candidate = `${base}-${counter}`;
    counter++;
  }
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  publishDueScheduledArticles();
  const db = getDb();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "";
  const categoryId = searchParams.get("category_id") || "";
  const districtId = searchParams.get("district_id") || "";
  const search = (searchParams.get("search") || "").trim();
  const demoFilter = searchParams.get("demo") || "";

  const where: string[] = [];
  const params: unknown[] = [];

  if (status && ["draft", "published", "scheduled"].includes(status)) {
    where.push("a.status = ?");
    params.push(status);
  }
  if (categoryId && Number(categoryId) > 0) {
    where.push("a.category_id = ?");
    params.push(Number(categoryId));
  }
  if (districtId && Number(districtId) > 0) {
    where.push("a.district_id = ?");
    params.push(Number(districtId));
  }
  if (demoFilter === "1") {
    where.push("a.is_demo = 1");
  } else if (demoFilter === "0") {
    where.push("a.is_demo = 0");
  }
  if (search) {
    const q = `%${search}%`;
    where.push("(a.title LIKE ? OR a.subtitle LIKE ? OR a.author_name LIKE ? OR a.source_name LIKE ?)");
    params.push(q, q, q, q);
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

  const articles = db
    .prepare(
      `SELECT a.*,
              c.name_hi AS category_name_hi, c.name_en AS category_name_en, c.slug AS category_slug,
              d.name_hi AS district_name_hi, d.name_en AS district_name_en, d.slug AS district_slug
       FROM articles a
       JOIN categories c ON a.category_id = c.id
       LEFT JOIN districts d ON a.district_id = d.id
       ${whereSql}
       ORDER BY datetime(a.updated_at) DESC, a.id DESC`
    )
    .all(...params)
    .map((r) => ({ ...r }));

  return NextResponse.json({ articles });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

    const title = (body.title || "").trim();
    const content = (body.content || "").trim();
    const categoryId = Number(body.category_id);
    const districtId =
      body.district_id && Number(body.district_id) > 0 ? Number(body.district_id) : null;

    if (!title || !content || !Number.isFinite(categoryId) || categoryId <= 0) {
      return NextResponse.json(
        { error: "शीर्षक, श्रेणी और समाचार विवरण आवश्यक हैं।" },
        { status: 400 }
      );
    }

    const status =
      body.status && ["draft", "published", "scheduled"].includes(body.status)
        ? body.status
        : "draft";

    const verificationStatus =
      body.verification_status === "developing" ? "developing" : "confirmed";

    const nowIso = new Date().toISOString();
    let publishedAt: string | null = null;
    let scheduledAt: string | null = null;

    if (status === "published") {
      publishedAt = nowIso;
    } else if (status === "scheduled") {
      if (!body.scheduled_at) {
        return NextResponse.json(
          { error: "शेड्यूल करने के लिए दिनांक और समय चुनें।" },
          { status: 400 }
        );
      }
      const parsedDate = new Date(body.scheduled_at);
      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json({ error: "अमान्य शेड्यूल दिनांक/समय।" }, { status: 400 });
      }
      scheduledAt = parsedDate.toISOString();
    }

    const slug = ensureUniqueSlug((body.slug || "").trim() || title);
    const db = getDb();

    const result = db
      .prepare(
        `INSERT INTO articles (
          slug, title, subtitle, content, featured_image, image_caption,
          category_id, district_id, author_name, source_name, source_url,
          original_published_at, verification_status, status, published_at, scheduled_at,
          is_featured, is_trending, youtube_url, tags, meta_title, meta_description,
          is_demo, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        title,
        (body.subtitle || "").trim(),
        content,
        (body.featured_image || "").trim() || "/images/demo/default-news.svg",
        (body.image_caption || "").trim(),
        categoryId,
        districtId,
        (body.author_name || "").trim() || session.displayName,
        (body.source_name || "").trim(),
        (body.source_url || "").trim(),
        body.original_published_at || null,
        verificationStatus,
        status,
        publishedAt,
        scheduledAt,
        body.is_featured ? 1 : 0,
        body.is_trending ? 1 : 0,
        (body.youtube_url || "").trim(),
        (body.tags || "").trim(),
        (body.meta_title || "").trim() || title,
        (body.meta_description || "").trim() || (body.subtitle || "").trim(),
        body.is_demo ? 1 : 0,
        nowIso,
        nowIso
      );

    return NextResponse.json({
      ok: true,
      id: Number(result.lastInsertRowid),
      slug,
    });
  } catch (err) {
    console.error("POST /api/admin/articles error:", err);
    return NextResponse.json({ error: "समाचार सहेजने में त्रुटि।" }, { status: 500 });
  }
}
