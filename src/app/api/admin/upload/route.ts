import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "कृपया अपलोड करने के लिए एक चित्र चुनें।" }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "केवल JPG, PNG, WEBP, GIF या SVG चित्र अपलोड किए जा सकते हैं।" },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "फ़ाइल का आकार 5MB से अधिक नहीं होना चाहिए।" },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    fs.mkdirSync(uploadDir, { recursive: true });

    const filename = `s4-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    const destPath = path.join(uploadDir, filename);

    const bytes = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(destPath, bytes);

    return NextResponse.json({
      ok: true,
      url: `/api/media/${filename}`,
      filename,
    });
  } catch (err) {
    console.error("POST /api/admin/upload error:", err);
    return NextResponse.json({ error: "चित्र अपलोड करने में त्रुटि।" }, { status: 500 });
  }
}
