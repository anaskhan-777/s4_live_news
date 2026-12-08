import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Newspaper,
  FileText,
  Clock,
  Radio,
  Video,
  Eye,
  PlusCircle,
  AlertTriangle,
  Mail,
  Radar,
  MapPin,
  AlertCircle,
} from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  getDemoCounts,
  getDiscoveryPendingCount,
  getSiteSettings,
  publishDueScheduledArticles,
} from "@/lib/queries";
import { formatHindiDateTime, formatShortDate } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { DemoClearButton } from "@/components/admin/DemoClearButton";
import { FetchUpNewsButton } from "@/components/admin/FetchUpNewsButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  publishDueScheduledArticles();
  const db = getDb();
  const settings = getSiteSettings();

  const stats = db
    .prepare(
      `SELECT
         SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published,
         SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS drafts,
         SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) AS scheduled,
         COALESCE(SUM(views), 0) AS total_views
       FROM articles`
    )
    .get() as {
    published: number | null;
    drafts: number | null;
    scheduled: number | null;
    total_views: number;
  };

  const totalFetched = (
    db.prepare("SELECT COUNT(*) as c FROM discovered_news").get() as { c: number }
  ).c;
  const breakingCount = (
    db.prepare("SELECT COUNT(*) as c FROM breaking_news WHERE is_active = 1").get() as { c: number }
  ).c;
  const videoCount = (
    db.prepare("SELECT COUNT(*) as c FROM videos WHERE is_active = 1").get() as { c: number }
  ).c;
  const unreadMessages = (
    db.prepare("SELECT COUNT(*) as c FROM contact_messages WHERE is_read = 0").get() as { c: number }
  ).c;
  const districtCount = (
    db.prepare("SELECT COUNT(*) as c FROM districts WHERE is_active = 1").get() as { c: number }
  ).c;
  const pendingDiscovery = getDiscoveryPendingCount();

  let failedSources: { name: string; error: string }[] = [];
  try {
    failedSources = JSON.parse(settings.last_discovery_failed_sources || "[]");
  } catch {
    failedSources = [];
  }

  const recentArticles = db
    .prepare(
      `SELECT a.id, a.title, a.slug, a.status, a.views, a.is_featured, a.is_trending, a.is_demo, a.updated_at,
              c.name_hi AS category_name_hi,
              d.name_hi AS district_name_hi
       FROM articles a
       JOIN categories c ON a.category_id = c.id
       LEFT JOIN districts d ON a.district_id = d.id
       ORDER BY datetime(a.updated_at) DESC, a.id DESC
       LIMIT 8`
    )
    .all() as {
    id: number;
    title: string;
    slug: string;
    status: string;
    views: number;
    is_featured: number;
    is_trending: number;
    is_demo: number;
    updated_at: string;
    category_name_hi: string;
    district_name_hi: string | null;
  }[];

  const demoCounts = getDemoCounts();
  const totalDemo = demoCounts.articles + demoCounts.breaking + demoCounts.videos;

  return (
    <AdminShell username={session.username} displayName={session.displayName}>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B192C]">
            यूपी न्यूज़रूम डैशबोर्ड (Admin Dashboard)
          </h1>
          <p className="text-sm text-slate-600">
            S4 LIVE INDIA के सभी 75 यूपी जिलों की खबरें, न्यूज़ डिस्कवरी, ब्रेकिंग टिकर और वीडियो यहां से प्रबंधित करें।
          </p>
        </div>

        <div className="flex flex-wrap items-start gap-2.5">
          <FetchUpNewsButton redirectToDiscovery />
          <Link
            href="/admin/articles/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-bold shadow-2xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>नया समाचार लिखें</span>
          </Link>
        </div>
      </div>

      {/* Sync & Discovery Status Strip */}
      <div className="mb-6 bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs">
        <div>
          <div className="text-slate-500 font-bold">कुल खोजे गए समाचार</div>
          <div className="text-lg font-black text-[#0B192C] mt-0.5">{totalFetched}</div>
        </div>
        <div>
          <div className="text-slate-500 font-bold">समीक्षा लंबित (Pending)</div>
          <div className="text-lg font-black text-amber-600 mt-0.5">{pendingDiscovery}</div>
        </div>
        <div>
          <div className="text-slate-500 font-bold">प्रकाशित समाचार</div>
          <div className="text-lg font-black text-emerald-700 mt-0.5">
            {stats.published || 0}
          </div>
        </div>
        <div>
          <div className="text-slate-500 font-bold">विफल स्रोत (Failed)</div>
          <div
            className={`text-lg font-black mt-0.5 ${
              failedSources.length > 0 ? "text-red-600" : "text-slate-700"
            }`}
          >
            {failedSources.length}
          </div>
        </div>
        <div>
          <div className="text-slate-500 font-bold">अंतिम सिंक (Last Sync)</div>
          <div className="text-xs font-extrabold text-[#0B192C] mt-1">
            {settings.last_discovery_sync_at
              ? formatHindiDateTime(settings.last_discovery_sync_at)
              : "अभी तक नहीं"}
          </div>
          <div className="text-[10px] text-slate-400">स्वचालित: हर 45 मिनट</div>
        </div>
      </div>

      {failedSources.length > 0 && (
        <div className="mb-6 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900">
          <div className="font-bold flex items-center gap-1.5 mb-1">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>अंतिम सिंक में अनुपलब्ध स्रोत:</span>
          </div>
          <ul className="list-disc pl-5 space-y-0.5">
            {failedSources.map((fs, i) => (
              <li key={i}>
                <strong>{fs.name}:</strong> {fs.error}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Demo Content Alert */}
      {totalDemo > 0 && (
        <div className="mb-6 p-4 rounded-lg bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-950">
              <div className="font-extrabold">डेमो सामग्री सक्रिय है</div>
              <p className="text-xs mt-0.5">
                {demoCounts.articles} डेमो समाचार, {demoCounts.breaking} डेमो ब्रेकिंग न्यूज़ और{" "}
                {demoCounts.videos} डेमो वीडियो प्लेसहोल्डर मौजूद हैं।
              </p>
            </div>
          </div>
          <DemoClearButton totalDemo={totalDemo} />
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>प्रकाशित समाचार</span>
            <Newspaper className="w-4 h-4 text-[#C8102E]" />
          </div>
          <div className="text-2xl font-black text-[#0B192C] mt-2">
            {stats.published || 0}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>ड्राफ्ट (Drafts)</span>
            <FileText className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-[#0B192C] mt-2">
            {stats.drafts || 0}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>शेड्यूल्ड (Scheduled)</span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-[#0B192C] mt-2">
            {stats.scheduled || 0}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>कुल पाठक व्यूज़</span>
            <Eye className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-[#0B192C] mt-2">
            {(stats.total_views || 0).toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <Link
          href="/admin/discovery"
          className="bg-[#0B192C] text-white border border-slate-800 hover:border-[#C8102E] rounded-lg p-4 flex items-center justify-between transition-colors"
        >
          <div>
            <div className="text-sm font-extrabold">NEWS DISCOVERY</div>
            <div className="text-xs text-amber-300 mt-0.5">{pendingDiscovery} समीक्षा लंबित</div>
          </div>
          <Radar className="w-6 h-6 text-[#C8102E]" />
        </Link>

        <Link
          href="/admin/districts"
          className="bg-white border border-slate-200 hover:border-[#C8102E] rounded-lg p-4 flex items-center justify-between transition-colors"
        >
          <div>
            <div className="text-sm font-extrabold text-[#0B192C]">यूपी जिले</div>
            <div className="text-xs text-slate-500 mt-0.5">{districtCount} सक्रिय जिले</div>
          </div>
          <MapPin className="w-6 h-6 text-[#C8102E]" />
        </Link>

        <Link
          href="/admin/breaking"
          className="bg-white border border-slate-200 hover:border-[#C8102E] rounded-lg p-4 flex items-center justify-between transition-colors"
        >
          <div>
            <div className="text-sm font-extrabold text-[#0B192C]">ब्रेकिंग टिकर</div>
            <div className="text-xs text-slate-500 mt-0.5">{breakingCount} सक्रिय</div>
          </div>
          <Radio className="w-6 h-6 text-[#C8102E]" />
        </Link>

        <Link
          href="/admin/videos"
          className="bg-white border border-slate-200 hover:border-[#C8102E] rounded-lg p-4 flex items-center justify-between transition-colors"
        >
          <div>
            <div className="text-sm font-extrabold text-[#0B192C]">वीडियो न्यूज़</div>
            <div className="text-xs text-slate-500 mt-0.5">{videoCount} सक्रिय वीडियो</div>
          </div>
          <Video className="w-6 h-6 text-[#C8102E]" />
        </Link>

        <Link
          href="/admin/messages"
          className="bg-white border border-slate-200 hover:border-[#C8102E] rounded-lg p-4 flex items-center justify-between transition-colors"
        >
          <div>
            <div className="text-sm font-extrabold text-[#0B192C]">पाठक संदेश</div>
            <div className="text-xs text-slate-500 mt-0.5">{unreadMessages} अपठित</div>
          </div>
          <Mail className="w-6 h-6 text-[#C8102E]" />
        </Link>
      </div>

      {/* Recent Articles */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#0B192C]">हालिया समाचार</h2>
          <Link href="/admin/articles" className="text-xs font-bold text-[#C8102E] hover:underline">
            सभी देखें →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">शीर्षक</th>
                <th className="px-4 py-3">जिला / श्रेणी</th>
                <th className="px-4 py-3">स्थिति</th>
                <th className="px-4 py-3">व्यूज़</th>
                <th className="px-4 py-3">अपडेट</th>
                <th className="px-4 py-3 text-right">कार्रवाई</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentArticles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500 text-sm">
                    अभी कोई समाचार प्रकाशित नहीं है। ऊपर <strong>FETCH LATEST UP NEWS</strong> दबाकर या{" "}
                    <Link href="/admin/discovery" className="text-[#C8102E] font-bold underline">
                      NEWS DISCOVERY
                    </Link>{" "}
                    से समाचार स्वीकृत कर प्रकाशित करें।
                  </td>
                </tr>
              ) : (
                recentArticles.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 max-w-sm">
                      <div className="font-bold text-[#0B192C] line-clamp-1">{art.title}</div>
                      <div className="flex items-center gap-1.5 mt-1">
                        {art.is_featured === 1 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-[#C8102E]">
                            Featured
                          </span>
                        )}
                        {art.is_trending === 1 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                            Trending
                          </span>
                        )}
                        {art.is_demo === 1 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            डेमो
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-600 whitespace-nowrap">
                      <div>{art.category_name_hi}</div>
                      {art.district_name_hi && (
                        <div className="text-[11px] text-[#C8102E] font-bold">
                          {art.district_name_hi}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                          art.status === "published"
                            ? "bg-emerald-100 text-emerald-800"
                            : art.status === "scheduled"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {art.status === "published"
                          ? "प्रकाशित"
                          : art.status === "scheduled"
                          ? "शेड्यूल्ड"
                          : "ड्राफ्ट"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{art.views}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {formatShortDate(art.updated_at)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                      <Link
                        href={`/admin/articles/${art.id}/edit`}
                        className="text-xs font-bold text-[#0B192C] hover:text-[#C8102E]"
                      >
                        संपादित करें
                      </Link>
                      {art.status === "published" && (
                        <Link
                          href={`/news/${art.slug}`}
                          target="_blank"
                          className="text-xs font-bold text-slate-500 hover:text-[#0B192C]"
                        >
                          देखें
                        </Link>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
