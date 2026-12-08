import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { extractYouTubeId } from "@/lib/utils";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const videos = db
    .prepare(
      `SELECT v.*, d.name_hi AS district_name_hi
       FROM videos v
       LEFT JOIN districts d ON v.district_id = d.id
       ORDER BY datetime(v.published_at) DESC, v.id DESC`
    )
    .all()
    .map((r) => ({ ...r }));
  return NextResponse.json({ videos });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      title?: string;
      youtube_url?: string;
      category_label?: string;
      description?: string;
      district_id?: number | null;
      source_name?: string;
      is_ground_report?: boolean;
      is_active?: boolean;
    };

    const title = (body.title || "").trim();
    const youtubeUrl = (body.youtube_url || "").trim();
    const youtubeId = extractYouTubeId(youtubeUrl) || "";

    if (!title) {
      return NextResponse.json({ error: "वीडियो शीर्षक आवश्यक है।" }, { status: 400 });
    }
    if (!youtubeId) {
      return NextResponse.json(
        { error: "कृपया मान्य YouTube वीडियो URL या 11-अक्षर का वीडियो ID दर्ज करें।" },
        { status: 400 }
      );
    }

    const districtId =
      body.district_id && Number(body.district_id) > 0 ? Number(body.district_id) : null;

    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO videos (title, youtube_url, youtube_id, category_label, description, district_id, source_name, is_ground_report, is_active, is_demo, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
      )
      .run(
        title,
        youtubeUrl,
        youtubeId,
        (body.category_label || "").trim() || "ग्राउंड रिपोर्ट",
        (body.description || "").trim(),
        districtId,
        (body.source_name || "").trim(),
        body.is_ground_report === false ? 0 : 1,
        body.is_active === false ? 0 : 1,
        new Date().toISOString()
      );

    return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid), youtube_id: youtubeId });
  } catch (err) {
    console.error("POST /api/admin/videos error:", err);
    return NextResponse.json({ error: "वीडियो जोड़ने में त्रुटि।" }, { status: 500 });
  }
}
