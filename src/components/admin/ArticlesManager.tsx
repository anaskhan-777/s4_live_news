"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Edit3,
  Trash2,
  ExternalLink,
  Star,
  Flame,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import type { Article, Category, District } from "@/lib/queries";
import { formatShortDate } from "@/lib/utils";

interface ArticlesManagerProps {
  initialArticles: Article[];
  categories: Category[];
  districts: District[];
}

export function ArticlesManager({
  initialArticles,
  categories,
  districts,
}: ArticlesManagerProps) {
  const router = useRouter();
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const filtered = articles.filter((a) => {
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (categoryFilter !== "all" && String(a.category_id) !== categoryFilter) return false;
    if (districtFilter !== "all") {
      if (districtFilter === "none" && a.district_id !== null) return false;
      if (districtFilter !== "none" && String(a.district_id) !== districtFilter) return false;
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (
        !a.title.toLowerCase().includes(q) &&
        !a.author_name.toLowerCase().includes(q) &&
        !(a.source_name || "").toLowerCase().includes(q) &&
        !(a.district_name_hi || "").toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const handleToggleFlag = async (
    article: Article,
    field: "is_featured" | "is_trending"
  ) => {
    setBusyId(article.id);
    try {
      const nextVal = article[field] === 1 ? false : true;
      const res = await fetch(`/api/admin/articles/${article.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextVal, is_demo: article.is_demo === 1 }),
      });
      if (res.ok) {
        setArticles((prev) =>
          prev.map((item) =>
            item.id === article.id ? { ...item, [field]: nextVal ? 1 : 0 } : item
          )
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handlePublishNow = async (article: Article) => {
    setBusyId(article.id);
    try {
      const res = await fetch(`/api/admin/articles/${article.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "published", is_demo: article.is_demo === 1 }),
      });
      if (res.ok) {
        setArticles((prev) =>
          prev.map((item) =>
            item.id === article.id
              ? { ...item, status: "published", published_at: new Date().toISOString() }
              : item
          )
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (article: Article) => {
    if (!window.confirm(`क्या आप वाकई "${article.title}" को स्थायी रूप से हटाना चाहते हैं?`)) {
      return;
    }
    setBusyId(article.id);
    try {
      const res = await fetch(`/api/admin/articles/${article.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setArticles((prev) => prev.filter((item) => item.id !== article.id));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="शीर्षक, जिला, स्रोत या रिपोर्टर..."
            className="w-full pl-9 pr-3 py-2 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-md border border-slate-300 text-sm bg-white"
        >
          <option value="all">सभी स्थिति (All Status)</option>
          <option value="published">प्रकाशित (Published)</option>
          <option value="draft">ड्राफ्ट (Draft)</option>
          <option value="scheduled">शेड्यूल्ड (Scheduled)</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-md border border-slate-300 text-sm bg-white"
        >
          <option value="all">सभी श्रेणियाँ (All Categories)</option>
          {categories.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.name_hi} ({c.name_en})
            </option>
          ))}
        </select>

        <select
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="px-3 py-2 rounded-md border border-slate-300 text-sm bg-white"
        >
          <option value="all">सभी 75 यूपी जिले (All Districts)</option>
          <option value="none">राज्यव्यापी (कोई विशेष जिला नहीं)</option>
          {districts.map((d) => (
            <option key={d.id} value={String(d.id)}>
              {d.name_hi} ({d.name_en})
            </option>
          ))}
        </select>
      </div>

      {/* Articles Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">समाचार</th>
                <th className="px-4 py-3">जिला / श्रेणी</th>
                <th className="px-4 py-3">स्थिति</th>
                <th className="px-4 py-3">हाइलाइट्स</th>
                <th className="px-4 py-3">दिनांक</th>
                <th className="px-4 py-3 text-right">कार्रवाई</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    कोई समाचार नहीं मिला।
                  </td>
                </tr>
              ) : (
                filtered.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 max-w-md">
                      <div className="flex items-start gap-3">
                        <img
                          src={art.featured_image || "/images/demo/default-news.svg"}
                          alt=""
                          className="w-16 h-11 rounded object-cover shrink-0 bg-slate-100 border border-slate-200"
                        />
                        <div>
                          <div className="font-bold text-[#0B192C] line-clamp-2 leading-snug">
                            {art.title}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                            <span>{art.author_name}</span>
                            {art.source_name && (
                              <span className="text-emerald-700 font-semibold">
                                • स्रोत: {art.source_name}
                              </span>
                            )}
                            {art.is_demo === 1 && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold">
                                डेमो
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">
                      <div className="font-bold text-slate-700">{art.category_name_hi}</div>
                      {art.district_name_hi && (
                        <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C8102E] mt-0.5">
                          <MapPin className="w-3 h-3" />
                          <span>{art.district_name_hi}</span>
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
                      {art.status === "scheduled" && art.scheduled_at && (
                        <div className="text-[10px] text-blue-700 mt-1">
                          {formatShortDate(art.scheduled_at)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === art.id}
                          onClick={() => handleToggleFlag(art, "is_featured")}
                          title="Featured / Hero में दिखाएं"
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold border transition-colors ${
                            art.is_featured === 1
                              ? "bg-[#C8102E] text-white border-[#C8102E]"
                              : "bg-white text-slate-600 border-slate-200 hover:border-[#C8102E]"
                          }`}
                        >
                          <Star className="w-3 h-3" />
                          <span>Hero</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === art.id}
                          onClick={() => handleToggleFlag(art, "is_trending")}
                          title="Trending में दिखाएं"
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold border transition-colors ${
                            art.is_trending === 1
                              ? "bg-[#0B192C] text-white border-[#0B192C]"
                              : "bg-white text-slate-600 border-slate-200 hover:border-[#0B192C]"
                          }`}
                        >
                          <Flame className="w-3 h-3" />
                          <span>Trend</span>
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {formatShortDate(art.published_at || art.updated_at)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {art.status !== "published" && (
                          <button
                            type="button"
                            disabled={busyId === art.id}
                            onClick={() => handlePublishNow(art)}
                            title="तुरंत प्रकाशित करें"
                            className="p-1.5 rounded border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        <Link
                          href={`/admin/articles/${art.id}/edit`}
                          className="p-1.5 rounded border border-slate-200 text-[#0B192C] hover:bg-slate-100"
                          title="संपादित करें"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Link>
                        {art.status === "published" && (
                          <Link
                            href={`/news/${art.slug}`}
                            target="_blank"
                            className="p-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-100"
                            title="लाइव देखें"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        )}
                        <button
                          type="button"
                          disabled={busyId === art.id}
                          onClick={() => handleDelete(art)}
                          className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50"
                          title="हटाएं"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
