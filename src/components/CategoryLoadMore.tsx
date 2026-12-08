"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import type { Article } from "@/lib/queries";
import { NewsCard } from "./NewsCard";

interface CategoryLoadMoreProps {
  categorySlug: string;
  initialArticles: Article[];
  totalCount: number;
}

export function CategoryLoadMore({
  categorySlug,
  initialArticles,
  totalCount,
}: CategoryLoadMoreProps) {
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialArticles.length < totalCount);

  const loadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        category: categorySlug,
        offset: String(articles.length),
        limit: "9",
      });
      const res = await fetch(`/api/articles?${params.toString()}`);
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as { articles: Article[]; total: number };
      const updated = [...articles, ...data.articles];
      setArticles(updated);
      setHasMore(updated.length < data.total && data.articles.length > 0);
    } catch {
      // Graceful fallback
    } finally {
      setLoading(false);
    }
  };

  if (articles.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-600">
        इस श्रेणी में अभी कोई समाचार प्रकाशित नहीं है।
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#0B192C] hover:bg-[#C8102E] text-white text-sm font-bold transition-colors disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>लोड हो रहा है...</span>
              </>
            ) : (
              <span>और खबरें लोड करें</span>
            )}
          </button>
        </div>
      )}
    </>
  );
}
