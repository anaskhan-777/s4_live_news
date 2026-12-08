import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  getCategories,
  getDiscoveredNews,
  getDiscoverySources,
  getDistricts,
  getSiteSettings,
} from "@/lib/queries";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  DiscoveryManager,
  type DiscoveryStats,
} from "@/components/admin/DiscoveryManager";

export const dynamic = "force-dynamic";

export default async function AdminDiscoveryPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const items = getDiscoveredNews("pending");
  const sources = getDiscoverySources();
  const categories = getCategories();
  const districts = getDistricts(false);
  const settings = getSiteSettings();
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
  let failedSources: { name: string; error: string }[] = [];
  try {
    failedSources = JSON.parse(settings.last_discovery_failed_sources || "[]");
  } catch {
    failedSources = [];
  }

  const initialStats: DiscoveryStats = {
    totalFetched,
    pendingCount,
    publishedCount,
    lastSyncAt: settings.last_discovery_sync_at || "",
    lastStatus: settings.last_discovery_status || "idle",
    failedSources,
  };

  return (
    <AdminShell username={session.username} displayName={session.displayName}>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#0B192C]">
          NEWS DISCOVERY — उत्तर प्रदेश समाचार खोज एवं संपादकीय समीक्षा
        </h1>
        <p className="text-sm text-slate-600">
          सत्यापित स्रोतों से नवीनतम यूपी समाचार खोजें, स्रोत लिंक जाँचें और संपादकीय स्वीकृति के बाद प्रकाशित करें।
        </p>
      </div>

      <DiscoveryManager
        initialItems={items}
        initialSources={sources}
        initialStats={initialStats}
        categories={categories}
        districts={districts}
      />
    </AdminShell>
  );
}
