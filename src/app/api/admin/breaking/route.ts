import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const items = db
    .prepare(
      `SELECT b.*, d.name_hi AS district_name_hi
       FROM breaking_news b
       LEFT JOIN districts d ON b.district_id = d.id
       ORDER BY b.priority DESC, b.id DESC`
    )
    .all()
    .map((r) => ({ ...r }));
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      headline?: string;
      article_slug?: string;
      district_id?: number | null;
      priority?: number;
      is_active?: boolean;
    };
    const headline = (body.headline || "").trim();
    if (!headline) {
      return NextResponse.json({ error: "ब्रेकिंग न्यूज़ हेडलाइन आवश्यक है।" }, { status: 400 });
    }

    const districtId =
      body.district_id && Number(body.district_id) > 0 ? Number(body.district_id) : null;

    const db = getDb();
    const res = db
      .prepare(
        "INSERT INTO breaking_news (headline, article_slug, district_id, is_active, priority, is_demo) VALUES (?, ?, ?, ?, ?, 0)"
      )
      .run(
        headline,
        (body.article_slug || "").trim(),
        districtId,
        body.is_active === false ? 0 : 1,
        Number(body.priority) || 0
      );

    return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) });
  } catch (err) {
    console.error("POST /api/admin/breaking error:", err);
    return NextResponse.json({ error: "ब्रेकिंग न्यूज़ जोड़ने में त्रुटि।" }, { status: 500 });
  }
}
