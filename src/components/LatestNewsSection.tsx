"use client";

import React, { useState } from "react";
import { Newspaper, Loader2 } from "lucide-react";
import type { Article } from "@/lib/queries";
import { NewsCard } from "./NewsCard";

interface LatestNewsSectionProps {
  initialArticles: Article[];
  totalCount: number;
  excludeIds: number[];
}

export function LatestNewsSection({
  initialArticles,
  totalCount,
  excludeIds,
}: LatestNewsSectionProps) {
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialArticles.length < totalCount);

  const handleLoadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        offset: String(articles.length),
        limit: "6",
      });
      if (excludeIds.length > 0) {
        params.set("exclude", excludeIds.join(","));
      }

      const res = await fetch(`/api/articles?${params.toString()}`);
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as { articles: Article[]; total: number };
      const nextList = [...articles, ...data.articles];
      setArticles(nextList);
      setHasMore(nextList.length < data.total && data.articles.length > 0);
    } catch {
      // Keep UI graceful if request fails
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="latest-news" className="py-10 border-t border-slate-200">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <span className="w-1.5 h-7 bg-[#C8102E] rounded-full" />
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B192C] flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-[#C8102E]" />
              <span>ताज़ा खबरें</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium">Latest News Updates</p>
          </div>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          कुल {totalCount} समाचार
        </span>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600 text-sm">
          अभी कोई समाचार प्रकाशित नहीं है। एडमिन डैशबोर्ड से नया समाचार प्रकाशित करें।
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#0B192C] hover:bg-[#C8102E] text-white text-sm font-bold transition-colors disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>लोड हो रहा है...</span>
              </>
            ) : (
              <span>और खबरें लोड करें (Load More)</span>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
