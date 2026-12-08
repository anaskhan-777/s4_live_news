import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = (await request.json()) as {
    headline?: string;
    article_slug?: string;
    district_id?: number | null;
    is_active?: boolean;
    priority?: number;
  };

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM breaking_news WHERE id = ?")
    .get(Number(id)) as
    | {
        id: number;
        headline: string;
        article_slug: string;
        district_id: number | null;
        is_active: number;
        priority: number;
      }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: "आइटम नहीं मिला।" }, { status: 404 });
  }

  const districtId =
    body.district_id !== undefined
      ? body.district_id && Number(body.district_id) > 0
        ? Number(body.district_id)
        : null
      : existing.district_id;

  db.prepare(
    "UPDATE breaking_news SET headline = ?, article_slug = ?, district_id = ?, is_active = ?, priority = ?, is_demo = 0 WHERE id = ?"
  ).run(
    (body.headline ?? existing.headline).trim(),
    (body.article_slug ?? existing.article_slug).trim(),
    districtId,
    typeof body.is_active === "boolean" ? (body.is_active ? 1 : 0) : existing.is_active,
    typeof body.priority === "number" ? body.priority : existing.priority,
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
  db.prepare("DELETE FROM breaking_news WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
