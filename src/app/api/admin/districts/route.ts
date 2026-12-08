import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getDistrictsWithCounts } from "@/lib/queries";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const districts = getDistrictsWithCounts(false);
  return NextResponse.json({ districts });
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      id?: number;
      is_active?: boolean;
      description_hi?: string;
    };

    if (!body.id) {
      return NextResponse.json({ error: "District ID required" }, { status: 400 });
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM districts WHERE id = ?")
      .get(Number(body.id)) as { id: number; is_active: number; description_hi: string } | undefined;

    if (!existing) {
      return NextResponse.json({ error: "District not found" }, { status: 404 });
    }

    db.prepare("UPDATE districts SET is_active = ?, description_hi = ? WHERE id = ?").run(
      typeof body.is_active === "boolean" ? (body.is_active ? 1 : 0) : existing.is_active,
      body.description_hi !== undefined ? body.description_hi.trim() : existing.description_hi,
      Number(body.id)
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PUT /api/admin/districts error:", err);
    return NextResponse.json({ error: "जिला अपडेट करने में त्रुटि।" }, { status: 500 });
  }
}
