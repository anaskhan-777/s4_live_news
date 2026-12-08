"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Power, Loader2, MapPin } from "lucide-react";
import type { BreakingNewsItem, District } from "@/lib/queries";

interface BreakingManagerProps {
  initialItems: BreakingNewsItem[];
  articleOptions: { slug: string; title: string }[];
  districts: District[];
}

export function BreakingManager({
  initialItems,
  articleOptions,
  districts,
}: BreakingManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<BreakingNewsItem[]>(initialItems);
  const [headline, setHeadline] = useState("");
  const [articleSlug, setArticleSlug] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [priority, setPriority] = useState(10);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline.trim()) return;
    setSaving(true);
    setError("");
    try {
      const distIdNum = districtId ? Number(districtId) : null;
      const res = await fetch("/api/admin/breaking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline,
          article_slug: articleSlug,
          district_id: distIdNum,
          priority,
          is_active: true,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; id?: number; error?: string };
      if (!res.ok) {
        setError(data.error || "त्रुटि हुई।");
      } else {
        const distName =
          districts.find((d) => d.id === distIdNum)?.name_hi || null;
        setItems((prev) => [
          {
            id: data.id || Date.now(),
            headline: headline.trim(),
            article_slug: articleSlug.trim(),
            district_id: distIdNum,
            district_name_hi: distName,
            is_active: 1,
            priority,
            is_demo: 0,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        setHeadline("");
        setArticleSlug("");
        setDistrictId("");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item: BreakingNewsItem) => {
    const next = item.is_active === 1 ? false : true;
    const res = await fetch(`/api/admin/breaking/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: next }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, is_active: next ? 1 : 0 } : x))
      );
      router.refresh();
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("क्या आप इस ब्रेकिंग न्यूज़ को हटाना चाहते हैं?")) return;
    const res = await fetch(`/api/admin/breaking/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
      >
        <h2 className="text-base font-extrabold text-[#0B192C]">
          नई ब्रेकिंग न्यूज़ जोड़ें
        </h2>

        {error && (
          <div className="p-3 rounded bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            ब्रेकिंग हेडलाइन *
          </label>
          <input
            type="text"
            required
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="ब्रेकिंग न्यूज़ टिकर के लिए संक्षिप्त और प्रभावी हिंदी हेडलाइन..."
            className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              जिला (वैकल्पिक — राज्यव्यापी या जिला)
            </label>
            <select
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm bg-white"
            >
              <option value="">-- राज्यव्यापी (संपूर्ण यूपी) --</option>
              {districts.map((d) => (
                <option key={d.id} value={String(d.id)}>
                  {d.name_hi} ({d.name_en})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              संबंधित समाचार से जोड़ें (वैकल्पिक)
            </label>
            <select
              value={articleSlug}
              onChange={(e) => setArticleSlug(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm bg-white"
            >
              <option value="">-- किसी लेख से लिंक न करें --</option>
              {articleOptions.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.title.slice(0, 70)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              प्राथमिकता (Priority)
            </label>
            <input
              type="number"
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-bold disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          <span>टिकर में जोड़ें</span>
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
        {items.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            कोई ब्रेकिंग न्यूज़ नहीं है।
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex-1 min-w-[240px]">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                      item.is_active === 1
                        ? "bg-red-100 text-[#C8102E]"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {item.is_active === 1 ? "LIVE" : "निष्क्रिय"}
                  </span>
                  {item.district_name_hi && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-[#0B192C] text-white">
                      <MapPin className="w-3 h-3 text-amber-400" />
                      {item.district_name_hi}
                    </span>
                  )}
                  <span className="text-[11px] text-slate-500">
                    प्राथमिकता: {item.priority}
                  </span>
                  {item.is_demo === 1 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                      डेमो
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-[#0B192C]">{item.headline}</p>
                {item.article_slug && (
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">
                    /news/{item.article_slug}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleActive(item)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-bold border ${
                    item.is_active === 1
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-slate-300 bg-slate-50 text-slate-600"
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{item.is_active === 1 ? "सक्रिय" : "चालू करें"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="p-2 rounded border border-red-200 text-red-600 hover:bg-red-50"
                  title="हटाएं"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
