import Link from "next/link";
import { Radio } from "lucide-react";
import type { BreakingNewsItem } from "@/lib/queries";

interface BreakingNewsTickerProps {
  items: BreakingNewsItem[];
}

export function BreakingNewsTicker({ items }: BreakingNewsTickerProps) {
  if (!items || items.length === 0) return null;

  return (
    <section
      aria-label="Breaking News"
      className="bg-[#0B192C] text-white border-b border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-stretch">
        {/* Red BREAKING NEWS Label */}
        <div className="flex items-center gap-2 bg-[#C8102E] px-3 sm:px-4 py-2.5 shrink-0">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
          </span>
          <span className="text-xs sm:text-sm font-extrabold tracking-wider uppercase whitespace-nowrap">
            BREAKING NEWS
          </span>
        </div>

        {/* Scrolling Ticker */}
        <div className="s4-ticker-wrap relative flex-1 overflow-hidden flex items-center bg-[#0B192C] px-3">
          <div className="s4-ticker-track items-center gap-8">
            {[...items, ...items].map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="inline-flex items-center gap-3 shrink-0">
                <span className="text-[#C8102E] font-bold" aria-hidden="true">
                  ●
                </span>
                {item.article_slug ? (
                  <Link
                    href={`/news/${item.article_slug}`}
                    className="text-sm font-semibold text-white hover:text-amber-300 transition-colors whitespace-nowrap"
                  >
                    {item.headline}
                  </Link>
                ) : (
                  <span className="text-sm font-semibold text-white whitespace-nowrap">
                    {item.headline}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Latest Updates Badge */}
        <Link
          href="/#latest-news"
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-200 hover:text-white border-l border-slate-700 shrink-0"
        >
          <Radio className="w-3.5 h-3.5 text-[#C8102E]" />
          <span>ताज़ा अपडेट</span>
        </Link>
      </div>
    </section>
  );
}
