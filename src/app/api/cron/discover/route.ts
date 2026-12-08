import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { runUpNewsDiscovery } from "@/lib/discovery";

async function isAuthorized(request: NextRequest): Promise<boolean> {
  const session = await getAdminSession();
  if (session) return true;

  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return false;
  const authHeader = request.headers.get("authorization") || "";
  return authHeader === `Bearer ${cronSecret}`;
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await runUpNewsDiscovery({ limitPerFeed: 12, maxAgeHours: 48 });
  return NextResponse.json({ ok: true, result });
}

export async function GET(request: NextRequest) {
  return POST(request);
}
