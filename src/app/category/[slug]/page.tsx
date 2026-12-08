import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  getCategories,
  getCategoryBySlug,
  getPublishedArticles,
  getSiteSettings,
} from "@/lib/queries";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CategoryLoadMore } from "@/components/CategoryLoadMore";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return { title: "श्रेणी नहीं मिली | S4 LIVE INDIA" };
  return {
    title: `${cat.name_hi} (${cat.name_en}) समाचार`,
    description: cat.description_hi || `${cat.name_hi} से जुड़ी ताज़ा हिंदी खबरें — S4 LIVE INDIA`,
    alternates: { canonical: `/category/${cat.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const settings = getSiteSettings();
  const categories = getCategories();
  const { articles, total } = getPublishedArticles({
    categorySlug: category.slug,
    limit: 9,
    offset: 0,
  });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={settings} activePath={`/category/${category.slug}`} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-5">
          <Link href="/" className="hover:text-[#C8102E] font-semibold">होम</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-[#0B192C]">{category.name_hi}</span>
        </nav>

        <div className="border-b-2 border-[#0B192C] pb-4 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#C8102E]">
              {category.name_en}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] mt-1">
              {category.name_hi}
            </h1>
            {category.description_hi && (
              <p className="text-sm text-slate-600 mt-1">{category.description_hi}</p>
            )}
          </div>
          <span className="text-xs font-bold text-slate-500">
            कुल {total} समाचार
          </span>
        </div>

        {/* Category Pills Quick Bar */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className={`px-3 py-1.5 rounded-md text-xs font-bold border transition-colors ${
                c.slug === category.slug
                  ? "bg-[#C8102E] text-white border-[#C8102E]"
                  : "bg-slate-50 text-[#0B192C] border-slate-200 hover:border-[#C8102E]"
              }`}
            >
              {c.name_hi}
            </Link>
          ))}
        </div>

        <CategoryLoadMore
          categorySlug={category.slug}
          initialArticles={articles}
          totalCount={total}
        />
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
