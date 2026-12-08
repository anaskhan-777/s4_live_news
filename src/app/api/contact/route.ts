import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      subject?: string;
      message?: string;
    };

    const name = (body.name || "").trim();
    const email = (body.email || "").trim();
    const phone = (body.phone || "").trim();
    const subject = (body.subject || "").trim();
    const message = (body.message || "").trim();

    if (!name || !message) {
      return NextResponse.json(
        { error: "कृपया नाम और संदेश आवश्यक रूप से दर्ज करें।" },
        { status: 400 }
      );
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO contact_messages (name, email, phone, subject, message)
       VALUES (?, ?, ?, ?, ?)`
    ).run(name.slice(0, 120), email.slice(0, 160), phone.slice(0, 40), subject.slice(0, 200), message.slice(0, 3000));

    return NextResponse.json({ ok: true, message: "आपका संदेश सफलतापूर्वक प्राप्त हुआ।" });
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json({ error: "संदेश भेजने में समस्या आई।" }, { status: 500 });
  }
}
