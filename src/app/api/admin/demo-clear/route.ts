import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json().catch(() => ({}))) as { scope?: string };
    const scope = body.scope || "all";
    const db = getDb();

    let deletedArticles = 0;
    let deletedBreaking = 0;
    let deletedVideos = 0;

    if (scope === "all" || scope === "articles") {
      deletedArticles = Number(db.prepare("DELETE FROM articles WHERE is_demo = 1").run().changes);
    }
    if (scope === "all" || scope === "breaking") {
      deletedBreaking = Number(db.prepare("DELETE FROM breaking_news WHERE is_demo = 1").run().changes);
    }
    if (scope === "all" || scope === "videos") {
      deletedVideos = Number(db.prepare("DELETE FROM videos WHERE is_demo = 1").run().changes);
    }

    return NextResponse.json({
      ok: true,
      deletedArticles,
      deletedBreaking,
      deletedVideos,
    });
  } catch (err) {
    console.error("POST /api/admin/demo-clear error:", err);
    return NextResponse.json({ error: "डेमो सामग्री हटाने में त्रुटि।" }, { status: 500 });
  }
}
