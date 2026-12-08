import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getPublishedArticles, getSiteSettings } from "@/lib/queries";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { NewsCard } from "@/components/NewsCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "समाचार खोजें (Search)",
  description: "S4 LIVE INDIA पर हिंदी और अंग्रेजी में समाचार खोजें।",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const settings = getSiteSettings();
  const { articles, total } = query
    ? getPublishedArticles({ search: query, limit: 24, offset: 0 })
    : { articles: [], total: 0 };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={settings} activePath="/search" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="max-w-2xl mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] mb-4">
            समाचार खोजें (Search News)
          </h1>
          <form action="/search" method="GET" className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="कीवर्ड, जिला, श्रेणी या शीर्षक लिखें..."
                className="w-full pl-10 pr-4 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-bold transition-colors"
            >
              खोजें
            </button>
          </form>
        </div>

        {query ? (
          <>
            <p className="text-sm text-slate-600 mb-6">
              <strong>&ldquo;{query}&rdquo;</strong> के लिए कुल <strong>{total}</strong> परिणाम मिले।
            </p>
            {articles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                <p className="text-slate-700 font-semibold">
                  इस कीवर्ड से संबंधित कोई समाचार नहीं मिला।
                </p>
                <Link
                  href="/"
                  className="inline-block mt-4 text-sm font-bold text-[#C8102E] hover:underline"
                >
                  होमपेज पर वापस जाएं →
                </Link>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-500">
            खोज शुरू करने के लिए ऊपर कोई शब्द या विषय दर्ज करें।
          </p>
        )}
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
