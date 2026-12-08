import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, hashPassword, verifyPassword } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getSiteSettings, updateSiteSettings } from "@/lib/queries";

const ALLOWED_SETTING_KEYS = new Set([
  "site_name",
  "tagline_hi",
  "brand_slogan",
  "logo_url",
  "instagram_handle",
  "instagram_url",
  "youtube_url",
  "facebook_url",
  "x_url",
  "whatsapp_channel_url",
  "contact_email",
  "contact_phone",
  "office_address",
  "ga_measurement_id",
  "show_breaking_ticker",
  "show_district_section",
  "show_politics_section",
  "show_crime_section",
  "show_govt_section",
  "show_education_jobs_section",
  "show_public_issues_section",
  "show_video_section",
  "show_social_section",
  "show_demo_notice",
  "hero_trending_count",
  "latest_initial_count",
  "about_summary_hi",
]);

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ settings: getSiteSettings() });
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      settings?: Record<string, string>;
      passwordChange?: { currentPassword?: string; newPassword?: string };
    };

    if (body.settings && typeof body.settings === "object") {
      const sanitized: Record<string, string> = {};
      for (const [k, v] of Object.entries(body.settings)) {
        if (ALLOWED_SETTING_KEYS.has(k) && typeof v === "string") {
          sanitized[k] = v.trim();
        }
      }
      updateSiteSettings(sanitized);
    }

    if (body.passwordChange?.newPassword) {
      const { currentPassword = "", newPassword } = body.passwordChange;
      if (newPassword.length < 8) {
        return NextResponse.json(
          { error: "नया पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।" },
          { status: 400 }
        );
      }

      const db = getDb();
      const user = db
        .prepare("SELECT id, password_hash FROM users WHERE id = ?")
        .get(session.userId) as { id: number; password_hash: string } | undefined;

      if (!user || !verifyPassword(currentPassword, user.password_hash)) {
        return NextResponse.json(
          { error: "वर्तमान पासवर्ड सही नहीं है।" },
          { status: 400 }
        );
      }

      const newHash = hashPassword(newPassword);
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(newHash, user.id);
    }

    return NextResponse.json({ ok: true, settings: getSiteSettings() });
  } catch (err) {
    console.error("PUT /api/admin/settings error:", err);
    return NextResponse.json({ error: "सेटिंग्स अपडेट करने में त्रुटि।" }, { status: 500 });
  }
}
