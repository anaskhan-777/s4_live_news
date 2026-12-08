"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import type { Article } from "@/lib/queries";
import { NewsCard } from "./NewsCard";

interface DistrictLoadMoreProps {
  districtSlug: string;
  initialArticles: Article[];
  totalCount: number;
}

export function DistrictLoadMore({
  districtSlug,
  initialArticles,
  totalCount,
}: DistrictLoadMoreProps) {
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialArticles.length < totalCount);

  const loadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        district: districtSlug,
        offset: String(articles.length),
        limit: "9",
      });
      const res = await fetch(`/api/articles?${params.toString()}`);
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as { articles: Article[]; total: number };
      const updated = [...articles, ...data.articles];
      setArticles(updated);
      setHasMore(updated.length < data.total && data.articles.length > 0);
    } finally {
      setLoading(false);
    }
  };

  if (articles.length === 0) return null;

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
              <span>जिले की और खबरें लोड करें</span>
            )}
          </button>
        </div>
      )}
    </>
  );
}
