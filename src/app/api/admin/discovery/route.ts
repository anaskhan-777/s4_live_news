import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { runUpNewsDiscovery } from "@/lib/discovery";
import {
  getDiscoveredNews,
  getDiscoverySources,
  getSiteSettings,
} from "@/lib/queries";

function getDiscoveryStats() {
  const db = getDb();
  const totalFetched = (
    db.prepare("SELECT COUNT(*) as c FROM discovered_news").get() as { c: number }
  ).c;
  const pendingCount = (
    db
      .prepare("SELECT COUNT(*) as c FROM discovered_news WHERE approval_status = 'pending'")
      .get() as { c: number }
  ).c;
  const publishedCount = (
    db
      .prepare("SELECT COUNT(*) as c FROM articles WHERE status = 'published'")
      .get() as { c: number }
  ).c;
  const settings = getSiteSettings();
  let failedSources: { name: string; error: string }[] = [];
  try {
    failedSources = JSON.parse(settings.last_discovery_failed_sources || "[]");
  } catch {
    failedSources = [];
  }
  return {
    totalFetched,
    pendingCount,
    publishedCount,
    lastSyncAt: settings.last_discovery_sync_at || "",
    lastStatus: settings.last_discovery_status || "idle",
    failedSources,
  };
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "pending";

  const items = getDiscoveredNews(status);
  const sources = getDiscoverySources();
  const stats = getDiscoveryStats();
  return NextResponse.json({ items, sources, stats });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: string;
      district_slug?: string;
      name?: string;
      source_type?: string;
      feed_url?: string;
      default_district_slug?: string;
      default_category_slug?: string;
      source_id?: number;
      is_active?: boolean;
    };

    const db = getDb();

    if (body.action === "add_source") {
      const name = (body.name || "").trim();
      const feedUrl = (body.feed_url || "").trim();
      if (!name || !feedUrl.startsWith("http")) {
        return NextResponse.json(
          { error: "कृपया मान्य स्रोत नाम और RSS/Atom Feed URL दर्ज करें।" },
          { status: 400 }
        );
      }

      db.prepare(
        `INSERT INTO discovery_sources (name, source_type, feed_url, default_district_slug, default_category_slug, is_active)
         VALUES (?, ?, ?, ?, ?, 1)`
      ).run(
        name,
        body.source_type || "verified_publisher",
        feedUrl,
        body.default_district_slug || "",
        body.default_category_slug || "up-samachar"
      );

      return NextResponse.json({ ok: true, sources: getDiscoverySources() });
    }

    if (body.action === "toggle_source" && body.source_id) {
      db.prepare("UPDATE discovery_sources SET is_active = ? WHERE id = ?").run(
        body.is_active ? 1 : 0,
        Number(body.source_id)
      );
      return NextResponse.json({ ok: true, sources: getDiscoverySources() });
    }

    if (body.action === "delete_source" && body.source_id) {
      db.prepare("DELETE FROM discovery_sources WHERE id = ?").run(Number(body.source_id));
      return NextResponse.json({ ok: true, sources: getDiscoverySources() });
    }

    const result = await runUpNewsDiscovery({
      districtSlug: body.district_slug || undefined,
      limitPerFeed: 15,
      maxAgeHours: 48,
    });

    const items = getDiscoveredNews("pending");
    const stats = getDiscoveryStats();
    return NextResponse.json({ ok: true, result, items, stats });
  } catch (err) {
    console.error("POST /api/admin/discovery error:", err);
    return NextResponse.json(
      { error: "न्यूज़ डिस्कवरी प्रक्रिया में त्रुटि।" },
      { status: 500 }
    );
  }
}
