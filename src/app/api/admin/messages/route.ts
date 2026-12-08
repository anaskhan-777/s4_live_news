import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const messages = db
    .prepare("SELECT * FROM contact_messages ORDER BY id DESC LIMIT 100")
    .all();
  return NextResponse.json({ messages });
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as { id?: number; is_read?: boolean };
  if (!body.id) {
    return NextResponse.json({ error: "Message ID required" }, { status: 400 });
  }

  const db = getDb();
  db.prepare("UPDATE contact_messages SET is_read = ? WHERE id = ?").run(
    body.is_read ? 1 : 0,
    Number(body.id)
  );
  return NextResponse.json({ ok: true });
}
