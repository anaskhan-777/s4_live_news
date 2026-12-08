"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, MapPin, ArrowRight } from "lucide-react";
import type { DistrictWithCount } from "@/lib/queries";

export function DistrictsDirectoryClient({
  districts,
}: {
  districts: DistrictWithCount[];
}) {
  const [query, setQuery] = useState("");
  const [division, setDivision] = useState("all");

  const divisions = Array.from(
    new Set(districts.map((d) => d.division_hi).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, "hi"));

  const filtered = districts.filter((d) => {
    if (division !== "all" && d.division_hi !== division) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      if (
        !d.name_hi.toLowerCase().includes(q) &&
        !d.name_en.toLowerCase().includes(q) &&
        !d.division_hi.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="जिले का नाम खोजें (उदा. लखनऊ, Varanasi, अयोध्या, नोएडा)..."
            className="w-full pl-9 pr-3.5 py-2.5 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
          />
        </div>

        <select
          value={division}
          onChange={(e) => setDivision(e.target.value)}
          className="px-3.5 py-2.5 rounded-md border border-slate-300 bg-white text-sm font-semibold text-[#0B192C]"
        >
          <option value="all">सभी 18 मंडल (All Divisions — {districts.length} जिले)</option>
          {divisions.map((div) => (
            <option key={div} value={div}>
              {div}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((d) => (
          <Link
            key={d.id}
            href={`/district/${d.slug}`}
            className="group bg-white border border-slate-200 hover:border-[#C8102E] rounded-lg p-4 flex flex-col justify-between transition-all hover:shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C8102E]">
                  <MapPin className="w-3.5 h-3.5" />
                  {d.division_hi}
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {d.article_count} खबरें
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-[#0B192C] mt-2 group-hover:text-[#C8102E] transition-colors">
                {d.name_hi}
              </h2>
              <p className="text-xs font-semibold text-slate-500">{d.name_en}</p>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0B192C] group-hover:text-[#C8102E]">
              <span>जिले की खबरें पढ़ें</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-600 text-sm">
          इस नाम से कोई जिला नहीं मिला।
        </div>
      )}
    </div>
  );
}
