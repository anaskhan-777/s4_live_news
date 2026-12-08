"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, ArrowRight } from "lucide-react";
import type { District } from "@/lib/queries";

interface DistrictQuickBarProps {
  districts: District[];
  currentSlug?: string;
}

const FEATURED_SLUGS = [
  "lucknow",
  "varanasi",
  "prayagraj",
  "kanpur-nagar",
  "agra",
  "gorakhpur",
  "ayodhya",
  "meerut",
  "gautam-buddha-nagar",
  "ghaziabad",
  "mathura",
  "jhansi",
  "bareilly",
  "aligarh",
  "moradabad",
];

export function DistrictQuickBar({
  districts,
  currentSlug = "",
}: DistrictQuickBarProps) {
  const router = useRouter();
  const featured = FEATURED_SLUGS.map((s) => districts.find((d) => d.slug === s)).filter(
    Boolean
  ) as District[];

  return (
    <section className="bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <MapPin className="w-4 h-4 text-[#C8102E]" />
            <span className="text-xs sm:text-sm font-extrabold text-[#0B192C]">
              अपना जिला चुनें (75 यूपी जिले):
            </span>
          </div>

          <div className="flex items-center gap-2 flex-1 min-w-[220px] max-w-xs">
            <select
              aria-label="उत्तर प्रदेश का जिला चुनें"
              value={currentSlug}
              onChange={(e) => {
                if (e.target.value) {
                  router.push(`/district/${e.target.value}`);
                }
              }}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-xs sm:text-sm font-bold text-[#0B192C] focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            >
              <option value="">-- सभी 75 जिलों में से चुनें --</option>
              {districts.map((d) => (
                <option key={d.id} value={d.slug}>
                  {d.name_hi} ({d.name_en})
                </option>
              ))}
            </select>
          </div>

          <Link
            href="/districts"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#C8102E] hover:underline shrink-0"
          >
            <span>सभी 75 जिले देखें</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
          {featured.map((d) => {
            const active = d.slug === currentSlug;
            return (
              <Link
                key={d.id}
                href={`/district/${d.slug}`}
                className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap border transition-colors ${
                  active
                    ? "bg-[#C8102E] text-white border-[#C8102E]"
                    : "bg-white text-[#0B192C] border-slate-200 hover:border-[#C8102E] hover:text-[#C8102E]"
                }`}
              >
                {d.name_hi}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
