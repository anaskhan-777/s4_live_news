import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { extractYouTubeId } from "@/lib/utils";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const db = getDb();
  const existing = db.prepare("SELECT * FROM videos WHERE id = ?").get(Number(id)) as
    | {
        id: number;
        title: string;
        youtube_url: string;
        youtube_id: string;
        category_label: string;
        description: string;
        is_ground_report: number;
        is_active: number;
      }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: "वीडियो नहीं मिला।" }, { status: 404 });
  }

  const body = (await request.json()) as {
    title?: string;
    youtube_url?: string;
    category_label?: string;
    description?: string;
    is_ground_report?: boolean;
    is_active?: boolean;
  };

  const youtubeUrl = body.youtube_url !== undefined ? body.youtube_url.trim() : existing.youtube_url;
  const youtubeId =
    body.youtube_url !== undefined ? extractYouTubeId(youtubeUrl) || "" : existing.youtube_id;

  db.prepare(
    `UPDATE videos SET
      title = ?, youtube_url = ?, youtube_id = ?, category_label = ?, description = ?,
      is_ground_report = ?, is_active = ?, is_demo = 0
     WHERE id = ?`
  ).run(
    (body.title ?? existing.title).trim(),
    youtubeUrl,
    youtubeId,
    (body.category_label ?? existing.category_label).trim(),
    (body.description ?? existing.description).trim(),
    typeof body.is_ground_report === "boolean"
      ? body.is_ground_report
        ? 1
        : 0
      : existing.is_ground_report,
    typeof body.is_active === "boolean" ? (body.is_active ? 1 : 0) : existing.is_active,
    Number(id)
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM videos WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
