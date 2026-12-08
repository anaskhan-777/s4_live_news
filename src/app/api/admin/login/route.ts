import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getAdminSession,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, user: session });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { username?: string; password?: string };
    const username = (body.username || "").trim();
    const password = body.password || "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "यूज़रनेम और पासवर्ड दोनों आवश्यक हैं।" },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = db
      .prepare("SELECT id, username, password_hash, display_name, role FROM users WHERE username = ?")
      .get(username) as
      | { id: number; username: string; password_hash: string; display_name: string; role: string }
      | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: "अमान्य यूज़रनेम या पासवर्ड।" },
        { status: 401 }
      );
    }

    const token = createSessionToken({
      userId: user.id,
      username: user.username,
      displayName: user.display_name,
      role: user.role,
    });

    const response = NextResponse.json({
      ok: true,
      user: {
        userId: user.id,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
      },
    });
    const opts = getSessionCookieOptions();
    response.cookies.set(SESSION_COOKIE_NAME, token, opts);
    return response;
  } catch (err) {
    console.error("POST /api/admin/login error:", err);
    return NextResponse.json({ error: "लॉगिन प्रक्रिया में त्रुटि।" }, { status: 500 });
  }
}
