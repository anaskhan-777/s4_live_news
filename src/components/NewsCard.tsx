import Link from "next/link";
import { Clock, ArrowRight, MapPin, ShieldCheck } from "lucide-react";
import type { Article } from "@/lib/queries";
import { formatShortDate } from "@/lib/utils";

interface NewsCardProps {
  article: Article;
  variant?: "card" | "compact";
}

export function NewsCard({ article, variant = "card" }: NewsCardProps) {
  const pubDate = formatShortDate(
    article.original_published_at || article.published_at || article.created_at
  );

  if (variant === "compact") {
    return (
      <article className="group flex gap-3.5 py-3 border-b border-slate-200 last:border-b-0">
        <Link
          href={`/news/${article.slug}`}
          className="relative w-28 h-20 rounded-md overflow-hidden shrink-0 bg-slate-100 border border-slate-200"
        >
          <img
            src={article.featured_image || "/images/demo/default-news.svg"}
            alt={article.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        <div className="flex flex-col justify-between min-w-0">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <Link
                href={`/category/${article.category_slug}`}
                className="text-[11px] font-bold uppercase tracking-wide text-[#C8102E] hover:underline"
              >
                {article.category_name_hi}
              </Link>
              {article.district_name_hi && article.district_slug && (
                <>
                  <span className="text-slate-300">•</span>
                  <Link
                    href={`/district/${article.district_slug}`}
                    className="text-[11px] font-bold text-[#0B192C] hover:text-[#C8102E]"
                  >
                    {article.district_name_hi}
                  </Link>
                </>
              )}
              {article.is_demo === 1 && (
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                  डेमो
                </span>
              )}
            </div>
            <h3 className="text-sm font-bold text-[#0B192C] leading-snug line-clamp-2 group-hover:text-[#C8102E] transition-colors">
              <Link href={`/news/${article.slug}`}>{article.title}</Link>
            </h3>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {pubDate}
            </span>
            {article.source_name && (
              <span className="truncate max-w-[140px]">• {article.source_name}</span>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden hover:shadow-md hover:border-slate-300 transition-all duration-200">
      <Link
        href={`/news/${article.slug}`}
        className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100"
      >
        <img
          src={article.featured_image || "/images/demo/default-news.svg"}
          alt={article.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
          <span className="px-2.5 py-1 rounded bg-[#C8102E] text-white text-[11px] font-bold shadow-xs">
            {article.category_name_hi}
          </span>
          {article.district_name_hi && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0B192C]/90 text-white text-[11px] font-bold shadow-xs">
              <MapPin className="w-3 h-3 text-amber-400" />
              {article.district_name_hi}
            </span>
          )}
        </div>
        {article.is_demo === 1 && (
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-amber-400/95 text-[#0B192C] text-[10px] font-extrabold">
            डेमो सामग्री
          </span>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0B192C] leading-snug line-clamp-2 group-hover:text-[#C8102E] transition-colors">
            <Link href={`/news/${article.slug}`}>{article.title}</Link>
          </h3>
          {article.subtitle && (
            <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
              {article.subtitle}
            </p>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
          {(article.source_name || article.verification_status === "developing") && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              {article.source_name ? (
                <span className="inline-flex items-center gap-1 font-semibold text-slate-600 truncate max-w-[180px]">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  स्रोत: {article.source_name}
                </span>
              ) : (
                <span />
              )}
              <span
                className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                  article.verification_status === "developing"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {article.verification_status === "developing" ? "विकासशील रिपोर्ट" : "पुष्ट समाचार"}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
              <Clock className="w-3.5 h-3.5" />
              {pubDate}
            </span>
            <Link
              href={`/news/${article.slug}`}
              className="inline-flex items-center gap-1 font-bold text-[#C8102E] hover:text-[#0B192C] transition-colors"
            >
              <span>पूरा पढ़ें</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
