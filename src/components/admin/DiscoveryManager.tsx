"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Radar,
  CheckCircle2,
  XCircle,
  FileText,
  ExternalLink,
  Loader2,
  Plus,
  Trash2,
  ShieldCheck,
  Clock,
  Upload,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import type {
  Category,
  DiscoveredNewsItem,
  DiscoverySource,
  District,
} from "@/lib/queries";
import { formatHindiDateTime } from "@/lib/utils";

export interface DiscoveryStats {
  totalFetched: number;
  pendingCount: number;
  publishedCount: number;
  lastSyncAt: string;
  lastStatus: string;
  failedSources: { name: string; error: string }[];
}

interface DiscoveryManagerProps {
  initialItems: DiscoveredNewsItem[];
  initialSources: DiscoverySource[];
  initialStats: DiscoveryStats;
  categories: Category[];
  districts: District[];
}

interface ReviewDraft {
  title: string;
  subtitle: string;
  content: string;
  category_id: number;
  district_id: string;
  featured_image: string;
  author_name: string;
  verification_status: "confirmed" | "developing";
  is_featured: boolean;
  is_trending: boolean;
}

export function DiscoveryManager({
  initialItems,
  initialSources,
  initialStats,
  categories,
  districts,
}: DiscoveryManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<DiscoveredNewsItem[]>(initialItems);
  const [sources, setSources] = useState<DiscoverySource[]>(initialSources);
  const [stats, setStats] = useState<DiscoveryStats>(initialStats);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [targetDistrictSlug, setTargetDistrictSlug] = useState("");
  const [fetching, setFetching] = useState(false);
  const [fetchNotice, setFetchNotice] = useState("");
  const [showSources, setShowSources] = useState(false);

  // Add source form
  const [newSrcName, setNewSrcName] = useState("");
  const [newSrcType, setNewSrcType] = useState("verified_publisher");
  const [newSrcUrl, setNewSrcUrl] = useState("");
  const [addingSrc, setAddingSrc] = useState(false);

  // Inline review panel state
  const [activeId, setActiveId] = useState<number | null>(null);
  const [draft, setDraft] = useState<ReviewDraft | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);

  const loadByStatus = async (status: string) => {
    setStatusFilter(status);
    const res = await fetch(`/api/admin/discovery?status=${encodeURIComponent(status)}`);
    if (res.ok) {
      const data = (await res.json()) as {
        items: DiscoveredNewsItem[];
        stats?: DiscoveryStats;
      };
      setItems(data.items);
      if (data.stats) setStats(data.stats);
    }
  };

  const handleRunDiscovery = async () => {
    setFetching(true);
    setFetchNotice("");
    try {
      const res = await fetch("/api/admin/discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          district_slug: targetDistrictSlug || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        result?: {
          fetchedFeeds: number;
          failedFeeds: { name: string; error: string }[];
          discoveredCount: number;
          duplicatesSkipped: number;
          staleSkipped: number;
        };
        items?: DiscoveredNewsItem[];
        stats?: DiscoveryStats;
      };

      if (!res.ok) {
        setFetchNotice(data.error || "डिस्कवरी में त्रुटि हुई।");
      } else if (data.result) {
        setFetchNotice(
          `खोज पूर्ण: ${data.result.fetchedFeeds} स्रोत फ़ीड जाँचे गए • ${data.result.discoveredCount} नए समाचार समीक्षा के लिए जुड़े • ${data.result.duplicatesSkipped} डुप्लीकेट व ${data.result.staleSkipped} पुराने (48h+) छोड़े गए${
            data.result.failedFeeds.length > 0
              ? ` • (${data.result.failedFeeds.length} स्रोत विफल)`
              : ""
          }`
        );
        if (data.items) {
          setStatusFilter("pending");
          setItems(data.items);
        }
        if (data.stats) setStats(data.stats);
        router.refresh();
      }
    } catch {
      setFetchNotice("नेटवर्क त्रुटि: डिस्कवरी फ़ीड तक पहुंच नहीं हो सकी।");
    } finally {
      setFetching(false);
    }
  };

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingSrc(true);
    try {
      const res = await fetch("/api/admin/discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_source",
          name: newSrcName,
          source_type: newSrcType,
          feed_url: newSrcUrl,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; sources?: DiscoverySource[] };
      if (res.ok && data.sources) {
        setSources(data.sources);
        setNewSrcName("");
        setNewSrcUrl("");
      }
    } finally {
      setAddingSrc(false);
    }
  };

  const toggleSource = async (src: DiscoverySource) => {
    const res = await fetch("/api/admin/discovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_source",
        source_id: src.id,
        is_active: src.is_active === 0,
      }),
    });
    const data = (await res.json()) as { sources?: DiscoverySource[] };
    if (res.ok && data.sources) setSources(data.sources);
  };

  const deleteSource = async (id: number) => {
    const res = await fetch("/api/admin/discovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_source", source_id: id }),
    });
    const data = (await res.json()) as { sources?: DiscoverySource[] };
    if (res.ok && data.sources) setSources(data.sources);
  };

  const openReview = (item: DiscoveredNewsItem) => {
    if (activeId === item.id) {
      setActiveId(null);
      setDraft(null);
      return;
    }
    setActiveId(item.id);
    setDraft({
      title: item.title,
      subtitle: item.summary,
      content: item.summary
        ? `${item.summary}\n\nस्रोत संदर्भ: ${item.source_name}`
        : `${item.title}\n\nस्रोत संदर्भ: ${item.source_name}`,
      category_id: item.category_id || categories[0]?.id || 1,
      district_id: item.district_id ? String(item.district_id) : "",
      featured_image: item.image_url || "/images/demo/default-news.svg",
      author_name: "S4 Live Desk",
      verification_status: item.verification_status,
      is_featured: false,
      is_trending: false,
    });
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !draft) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string };
      if (res.ok && data.url) {
        setDraft({ ...draft, featured_image: data.url });
      }
    } finally {
      setUploadingImg(false);
    }
  };

  const handleDecision = async (
    item: DiscoveredNewsItem,
    action: "publish" | "draft" | "reject"
  ) => {
    setBusyId(item.id);
    try {
      const payload =
        action === "reject"
          ? { action: "reject" }
          : {
              action,
              ...(draft && activeId === item.id
                ? draft
                : {
                    title: item.title,
                    subtitle: item.summary,
                    category_id: item.category_id,
                    district_id: item.district_id,
                    featured_image: item.image_url,
                    verification_status: item.verification_status,
                  }),
              district_id:
                draft && activeId === item.id
                  ? draft.district_id
                    ? Number(draft.district_id)
                    : null
                  : item.district_id,
            };

      const res = await fetch(`/api/admin/discovery/${item.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setItems((prev) => prev.filter((x) => x.id !== item.id));
        setStats((prev) => ({
          ...prev,
          pendingCount: Math.max(0, prev.pendingCount - 1),
          publishedCount:
            action === "publish" ? prev.publishedCount + 1 : prev.publishedCount,
        }));
        if (activeId === item.id) {
          setActiveId(null);
          setDraft(null);
        }
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sync Telemetry Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-white border border-slate-200 rounded-lg p-4 text-xs">
        <div>
          <div className="text-slate-500 font-bold">Total Fetched News</div>
          <div className="text-xl font-black text-[#0B192C] mt-0.5">{stats.totalFetched}</div>
        </div>
        <div>
          <div className="text-slate-500 font-bold">Pending Approval</div>
          <div className="text-xl font-black text-amber-600 mt-0.5">{stats.pendingCount}</div>
        </div>
        <div>
          <div className="text-slate-500 font-bold">Published News</div>
          <div className="text-xl font-black text-emerald-700 mt-0.5">{stats.publishedCount}</div>
        </div>
        <div>
          <div className="text-slate-500 font-bold">Failed Sources</div>
          <div
            className={`text-xl font-black mt-0.5 ${
              stats.failedSources.length > 0 ? "text-red-600" : "text-slate-700"
            }`}
          >
            {stats.failedSources.length}
          </div>
        </div>
        <div>
          <div className="text-slate-500 font-bold">Last Sync Time</div>
          <div className="text-xs font-extrabold text-[#0B192C] mt-1">
            {stats.lastSyncAt ? formatHindiDateTime(stats.lastSyncAt) : "अभी तक नहीं"}
          </div>
          <div className="text-[10px] text-slate-400">Auto-Sync: हर 45 मिनट</div>
        </div>
      </div>

      {/* Discovery Runner Control Panel */}
      <div className="bg-[#0B192C] text-white rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold flex items-center gap-2">
              <Radar className="w-5 h-5 text-[#C8102E]" />
              <span>उत्तर प्रदेश न्यूज़ डिस्कवरी (Last 24–48 Hours)</span>
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              आधिकारिक पोर्टल, पुलिस/सरकारी विज्ञप्तियां, और सत्यापित हिंदी समाचार स्रोतों से पिछले 48 घंटों की ताज़ा यूपी खबरें प्राप्त करें।{" "}
              <strong className="text-amber-300">
                बिना संपादकीय स्वीकृति के कोई भी खबर वेबसाइट पर प्रकाशित नहीं होगी।
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSources((p) => !p)}
            className="px-3.5 py-2 rounded-md bg-white/10 hover:bg-white/20 text-xs font-bold"
          >
            {showSources ? "स्रोत प्रबंधन छुपाएं" : `स्रोत प्रबंधित करें (${sources.length})`}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={targetDistrictSlug}
            onChange={(e) => setTargetDistrictSlug(e.target.value)}
            className="bg-white text-[#0B192C] px-3.5 py-2.5 rounded-md text-sm font-bold min-w-[240px]"
          >
            <option value="">संपूर्ण उत्तर प्रदेश (सभी सक्रिय स्रोत)</option>
            {districts.map((d) => (
              <option key={d.id} value={d.slug}>
                जिला विशेष: {d.name_hi} ({d.name_en})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleRunDiscovery}
            disabled={fetching}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-extrabold transition-colors disabled:opacity-60"
          >
            {fetching ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>ताज़ा समाचार ला रहे हैं...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>FETCH LATEST UP NEWS</span>
              </>
            )}
          </button>
        </div>

        {fetchNotice && (
          <div className="p-3 rounded-md bg-white/10 border border-white/20 text-xs font-semibold text-amber-200">
            {fetchNotice}
          </div>
        )}

        {stats.failedSources.length > 0 && (
          <div className="p-3 rounded-md bg-red-950/60 border border-red-400/30 text-xs text-red-200 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <span>विफल स्रोत (Failed Sources):</span>
            </div>
            {stats.failedSources.map((fs, i) => (
              <div key={i}>
                • {fs.name}: {fs.error}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sources Management Drawer */}
      {showSources && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
          <h3 className="text-base font-extrabold text-[#0B192C]">
            सत्यापित समाचार स्रोत एवं फ़ीड्स (Verified RSS / Official / Publisher Feeds)
          </h3>

          <form onSubmit={handleAddSource} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={newSrcName}
              onChange={(e) => setNewSrcName(e.target.value)}
              placeholder="स्रोत का नाम (उदा. UP Govt Portal)"
              className="px-3 py-2 rounded border border-slate-300 text-xs"
            />
            <select
              value={newSrcType}
              onChange={(e) => setNewSrcType(e.target.value)}
              className="px-3 py-2 rounded border border-slate-300 text-xs bg-white"
            >
              <option value="verified_publisher">Verified Hindi Publisher RSS</option>
              <option value="govt_portal">Official Govt Portal</option>
              <option value="district_feed">District Administration</option>
              <option value="police_release">Police / Press Release</option>
              <option value="news_aggregator">Google News RSS</option>
              <option value="youtube_rss">Official YouTube Channel RSS</option>
            </select>
            <input
              type="url"
              required
              value={newSrcUrl}
              onChange={(e) => setNewSrcUrl(e.target.value)}
              placeholder="https://.../rss.xml"
              className="px-3 py-2 rounded border border-slate-300 text-xs"
            />
            <button
              type="submit"
              disabled={addingSrc}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-[#0B192C] text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>स्रोत जोड़ें</span>
            </button>
          </form>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-md">
            {sources.map((src) => (
              <div key={src.id} className="p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[#0B192C]">{src.name}</div>
                  <div className="text-slate-500 truncate font-mono">{src.feed_url}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                    {src.source_type}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleSource(src)}
                    className={`px-2.5 py-1 rounded font-bold border ${
                      src.is_active === 1
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : "bg-slate-50 border-slate-300 text-slate-600"
                    }`}
                  >
                    {src.is_active === 1 ? "सक्रिय" : "बंद"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSource(src.id)}
                    className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: "pending", label: `समीक्षा लंबित (${stats.pendingCount})` },
          { key: "approved", label: "स्वीकृत (Approved)" },
          { key: "rejected", label: "अस्वीकृत (Rejected)" },
          { key: "all", label: `सभी (${stats.totalFetched})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => loadByStatus(tab.key)}
            className={`px-4 py-2 rounded-md text-xs font-extrabold border transition-colors ${
              statusFilter === tab.key
                ? "bg-[#C8102E] text-white border-[#C8102E]"
                : "bg-white text-[#0B192C] border-slate-200 hover:border-[#C8102E]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Discovered Items Queue */}
      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-lg p-10 text-center text-slate-600 text-sm">
            इस श्रेणी में कोई डिस्कवर्ड समाचार नहीं है। ऊपर <strong>FETCH LATEST UP NEWS</strong> पर क्लिक करें।
          </div>
        ) : (
          items.map((item) => {
            const isOpen = activeId === item.id && draft !== null;
            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  {/* Thumbnail preview */}
                  <div className="w-28 h-20 rounded-md overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                    <img
                      src={item.image_url || "/images/demo/default-news.svg"}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-1.5 flex-1 min-w-[240px]">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${
                          item.verification_status === "confirmed"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        <ShieldCheck className="w-3 h-3" />
                        {item.verification_status === "confirmed"
                          ? "Confirmed Source"
                          : "Developing Story"}
                      </span>
                      {item.district_name_hi && (
                        <span className="px-2 py-0.5 rounded bg-[#0B192C] text-white">
                          जिला: {item.district_name_hi}
                        </span>
                      )}
                      {item.category_name_hi && (
                        <span className="px-2 py-0.5 rounded bg-red-50 text-[#C8102E]">
                          {item.category_name_hi}
                        </span>
                      )}
                      <span className="text-slate-500 font-medium inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatHindiDateTime(item.original_published_at || item.discovered_at)}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-extrabold text-[#0B192C] leading-snug">
                      {item.title}
                    </h3>

                    {item.summary && (
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.summary}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                      <span className="font-bold text-slate-700">
                        स्रोत: {item.source_name}
                      </span>
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#C8102E] font-bold hover:underline"
                      >
                        <span>मूल स्रोत खोलें</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  {item.approval_status === "pending" && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleDecision(item, "publish")}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve &amp; Publish</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openReview(item)}
                        className="px-3 py-2 rounded-md bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-bold"
                      >
                        {isOpen ? "बंद करें" : "Edit & Review"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleDecision(item, "reject")}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}

                  {item.approval_status === "approved" && item.approved_article_id && (
                    <Link
                      href={`/admin/articles/${item.approved_article_id}/edit`}
                      className="px-3 py-1.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold"
                    >
                      स्वीकृत लेख देखें →
                    </Link>
                  )}
                </div>

                {/* Editorial Approval Form */}
                {isOpen && draft && (
                  <div className="pt-4 border-t border-slate-200 bg-slate-50 rounded-lg p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-[#0B192C] mb-1">
                          संपादित हिंदी शीर्षक (Edit Headline)
                        </label>
                        <input
                          type="text"
                          value={draft.title}
                          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                          className="w-full px-3 py-2 rounded border border-slate-300 bg-white text-sm font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0B192C] mb-1">
                          उत्तर प्रदेश जिला
                        </label>
                        <select
                          value={draft.district_id}
                          onChange={(e) => setDraft({ ...draft, district_id: e.target.value })}
                          className="w-full px-3 py-2 rounded border border-slate-300 bg-white text-xs font-bold"
                        >
                          <option value="">-- राज्यव्यापी यूपी समाचार --</option>
                          {districts.map((d) => (
                            <option key={d.id} value={String(d.id)}>
                              {d.name_hi} ({d.name_en})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0B192C] mb-1">
                          श्रेणी
                        </label>
                        <select
                          value={draft.category_id}
                          onChange={(e) =>
                            setDraft({ ...draft, category_id: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 rounded border border-slate-300 bg-white text-xs font-bold"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name_hi} ({c.name_en})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0B192C] mb-1">
                          रिपोर्टर / डेस्क नाम
                        </label>
                        <input
                          type="text"
                          value={draft.author_name}
                          onChange={(e) => setDraft({ ...draft, author_name: e.target.value })}
                          className="w-full px-3 py-2 rounded border border-slate-300 bg-white text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0B192C] mb-1">
                          सत्यापन स्थिति
                        </label>
                        <select
                          value={draft.verification_status}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              verification_status:
                                e.target.value === "developing" ? "developing" : "confirmed",
                            })
                          }
                          className="w-full px-3 py-2 rounded border border-slate-300 bg-white text-xs font-bold"
                        >
                          <option value="confirmed">Confirmed Report (पुष्ट)</option>
                          <option value="developing">Developing Story (विकासशील)</option>
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-[#0B192C] mb-1">
                          संक्षिप्त सारांश / विवरण (Original Editorial Summary)
                        </label>
                        <textarea
                          rows={4}
                          value={draft.content}
                          onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                          className="w-full px-3 py-2 rounded border border-slate-300 bg-white text-xs leading-relaxed"
                        />
                      </div>

                      <div className="md:col-span-2 flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-slate-300 bg-white text-xs font-bold cursor-pointer">
                          {uploadingImg ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5 text-[#C8102E]" />
                          )}
                          <span>समाचार चित्र अपलोड करें</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleUploadImage}
                            className="hidden"
                          />
                        </label>
                        <input
                          type="text"
                          value={draft.featured_image}
                          onChange={(e) =>
                            setDraft({ ...draft, featured_image: e.target.value })
                          }
                          placeholder="या चित्र URL"
                          className="flex-1 min-w-[200px] px-3 py-2 rounded border border-slate-300 bg-white text-xs"
                        />
                      </div>

                      <div className="md:col-span-2 flex flex-wrap items-center gap-5">
                        <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draft.is_featured}
                            onChange={(e) =>
                              setDraft({ ...draft, is_featured: e.target.checked })
                            }
                            className="w-4 h-4 accent-[#C8102E]"
                          />
                          <span>Featured (Hero) में दिखाएं</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draft.is_trending}
                            onChange={(e) =>
                              setDraft({ ...draft, is_trending: e.target.checked })
                            }
                            className="w-4 h-4 accent-[#C8102E]"
                          />
                          <span>Trending में दिखाएं</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleDecision(item, "publish")}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-xs font-extrabold disabled:opacity-60"
                      >
                        {busyId === item.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>स्वीकृत करें और प्रकाशित करें (Approve &amp; Publish)</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleDecision(item, "draft")}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-60"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>ड्राफ्ट के रूप में स्वीकृत करें (Approve as Draft)</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
