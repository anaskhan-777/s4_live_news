"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, MapPin, ExternalLink, Power, Save } from "lucide-react";
import type { DistrictWithCount } from "@/lib/queries";

export function DistrictsManager({
  initialDistricts,
}: {
  initialDistricts: DistrictWithCount[];
}) {
  const [districts, setDistricts] = useState<DistrictWithCount[]>(initialDistricts);
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDesc, setEditDesc] = useState("");

  const filtered = districts.filter((d) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      d.name_hi.toLowerCase().includes(q) ||
      d.name_en.toLowerCase().includes(q) ||
      d.division_hi.toLowerCase().includes(q)
    );
  });

  const toggleActive = async (d: DistrictWithCount) => {
    const next = d.is_active === 0;
    const res = await fetch("/api/admin/districts", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: d.id, is_active: next }),
    });
    if (res.ok) {
      setDistricts((prev) =>
        prev.map((x) => (x.id === d.id ? { ...x, is_active: next ? 1 : 0 } : x))
      );
    }
  };

  const saveDescription = async (d: DistrictWithCount) => {
    const res = await fetch("/api/admin/districts", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: d.id, description_hi: editDesc }),
    });
    if (res.ok) {
      setDistricts((prev) =>
        prev.map((x) => (x.id === d.id ? { ...x, description_hi: editDesc } : x))
      );
      setEditingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="75 यूपी जिलों में से खोजें (उदा. लखनऊ, Varanasi, अयोध्या)..."
            className="w-full pl-9 pr-3 py-2 rounded-md border border-slate-300 text-sm"
          />
        </div>
        <span className="text-xs font-extrabold text-slate-600">
          दिखाए जा रहे जिले: {filtered.length} / {districts.length}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((d) => (
          <div
            key={d.id}
            className="bg-white border border-slate-200 rounded-lg p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#C8102E]" />
                  <h2 className="text-base font-extrabold text-[#0B192C]">
                    {d.name_hi} ({d.name_en})
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {d.division_hi} • {d.article_count} प्रकाशित खबरें
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleActive(d)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold border ${
                    d.is_active === 1
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                      : "bg-slate-100 border-slate-300 text-slate-600"
                  }`}
                >
                  <Power className="w-3 h-3" />
                  <span>{d.is_active === 1 ? "सक्रिय" : "बंद"}</span>
                </button>
                <Link
                  href={`/district/${d.slug}`}
                  target="_blank"
                  className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-[#C8102E]"
                  title="जिला पेज खोलें"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {editingId === d.id ? (
              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => saveDescription(d)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#C8102E] text-white text-xs font-bold"
                  >
                    <Save className="w-3 h-3" />
                    <span>सहेजें</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="px-3 py-1.5 rounded border border-slate-300 text-xs font-bold"
                  >
                    रद्द करें
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs text-slate-600 leading-relaxed">{d.description_hi}</p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(d.id);
                    setEditDesc(d.description_hi);
                  }}
                  className="text-xs font-bold text-[#C8102E] hover:underline shrink-0"
                >
                  विवरण बदलें
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
