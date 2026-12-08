import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Clock,
  User,
  Eye,
  ChevronRight,
  Tag,
  AlertCircle,
  MapPin,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import {
  getArticleBySlug,
  getMostReadArticles,
  getRelatedArticles,
  getSiteSettings,
  incrementArticleViews,
} from "@/lib/queries";
import {
  extractYouTubeId,
  formatHindiDateTime,
  getReadingTimeHindi,
  stripHtml,
} from "@/lib/utils";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ShareButtons } from "@/components/ShareButtons";
import { NewsCard } from "@/components/NewsCard";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return { title: "समाचार नहीं मिला | S4 LIVE INDIA" };
  }

  const title = article.meta_title || article.title;
  const description =
    article.meta_description || article.subtitle || stripHtml(article.content).slice(0, 160);
  const imageUrl = article.featured_image.startsWith("http")
    ? article.featured_image
    : `${SITE_URL}${article.featured_image}`;

  return {
    title,
    description,
    alternates: {
      canonical: `/news/${article.slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${SITE_URL}/news/${article.slug}`,
      publishedTime: article.published_at || article.created_at,
      modifiedTime: article.updated_at,
      section: article.category_name_hi,
      authors: [article.author_name],
      images: [{ url: imageUrl, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  incrementArticleViews(article.id);
  const settings = getSiteSettings();
  const related = getRelatedArticles(article.category_id, article.id, article.district_id, 4);
  const mostRead = getMostReadArticles(5);
  const youtubeId = extractYouTubeId(article.youtube_url);
  const fullUrl = `${SITE_URL}/news/${article.slug}`;
  const paragraphs = article.content
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const tags = article.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  // Google News friendly NewsArticle JSON-LD
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.subtitle || stripHtml(article.content).slice(0, 160),
    image: [
      article.featured_image.startsWith("http")
        ? article.featured_image
        : `${SITE_URL}${article.featured_image}`,
    ],
    datePublished: article.published_at || article.created_at,
    dateModified: article.updated_at,
    author: {
      "@type": "Person",
      name: article.author_name,
    },
    publisher: {
      "@type": "Organization",
      name: "S4 LIVE INDIA",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}${settings.logo_url || "/images/s4-live-logo.jpg"}`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": fullUrl,
    },
    articleSection: article.category_name_hi,
    dateline: article.district_name_hi
      ? `${article.district_name_hi}, उत्तर प्रदेश`
      : "उत्तर प्रदेश, भारत",
    inLanguage: "hi-IN",
  };

  if (article.source_url) {
    jsonLd.isBasedOn = article.source_url;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={settings} activePath={`/category/${article.category_slug}`} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mb-5">
          <Link href="/" className="hover:text-[#C8102E] font-semibold">होम</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          {article.district_name_hi && article.district_slug && (
            <>
              <Link
                href={`/district/${article.district_slug}`}
                className="hover:text-[#C8102E] font-semibold"
              >
                {article.district_name_hi}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
            </>
          )}
          <Link href={`/category/${article.category_slug}`} className="hover:text-[#C8102E] font-semibold">
            {article.category_name_hi}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-700 truncate max-w-xs sm:max-w-md">{article.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Article Content Column */}
          <article className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Link
                href={`/category/${article.category_slug}`}
                className="px-3 py-1 rounded bg-[#C8102E] text-white text-xs font-extrabold"
              >
                {article.category_name_hi}
              </Link>
              {article.district_name_hi && article.district_slug && (
                <Link
                  href={`/district/${article.district_slug}`}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#0B192C] text-white text-xs font-extrabold"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>{article.district_name_hi}</span>
                </Link>
              )}
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold ${
                  article.verification_status === "developing"
                    ? "bg-amber-100 text-amber-900"
                    : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {article.verification_status === "developing"
                  ? "विकासशील समाचार (Developing)"
                  : "पुष्ट समाचार (Confirmed)"}
              </span>
              {article.is_demo === 1 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-100 text-amber-900 text-xs font-bold">
                  <AlertCircle className="w-3.5 h-3.5" />
                  डेमो प्रीव्यू सामग्री
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B192C] leading-tight">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="mt-3 text-base sm:text-lg text-slate-600 font-medium leading-relaxed">
                {article.subtitle}
              </p>
            )}

            {/* Meta Info Bar */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#0B192C]">
                <User className="w-4 h-4 text-[#C8102E]" />
                {article.author_name}
              </span>
              <time
                dateTime={article.published_at || article.created_at}
                className="inline-flex items-center gap-1.5"
              >
                <Clock className="w-4 h-4 text-slate-400" />
                {formatHindiDateTime(article.published_at || article.created_at)}
              </time>
              <span>• {getReadingTimeHindi(article.content)}</span>
              <span className="inline-flex items-center gap-1">
                <Eye className="w-4 h-4 text-slate-400" />
                {(article.views + 1).toLocaleString("en-IN")} पाठक
              </span>
            </div>

            <div className="mt-4">
              <ShareButtons title={article.title} url={fullUrl} />
            </div>

            {/* Featured Image */}
            <figure className="mt-6">
              <div className="relative aspect-[16/9] w-full rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                <img
                  src={article.featured_image || "/images/demo/default-news.svg"}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
              </div>
              {article.image_caption && (
                <figcaption className="mt-2 text-xs text-slate-500 italic">
                  {article.image_caption}
                </figcaption>
              )}
            </figure>

            {/* Optional Embedded YouTube Video */}
            {youtubeId && (
              <div className="mt-6 rounded-lg overflow-hidden border border-slate-200 bg-black aspect-video">
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                  title={article.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            )}

            {/* Full Article Body */}
            <div className="mt-6 space-y-5 text-base sm:text-[17px] text-slate-800 leading-[1.85]">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {/* Source Attribution Box */}
            {(article.source_name || article.source_url) && (
              <div className="mt-7 p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm space-y-1.5">
                <div className="font-extrabold text-[#0B192C] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>स्रोत एवं संदर्भ (Source Attribution)</span>
                </div>
                {article.source_name && (
                  <p className="text-slate-700">
                    <strong>मूल स्रोत:</strong> {article.source_name}
                    {article.original_published_at && (
                      <span className="text-slate-500">
                        {" "}
                        • मूल प्रकाशन: {formatHindiDateTime(article.original_published_at)}
                      </span>
                    )}
                  </p>
                )}
                {article.source_url && (
                  <p>
                    <a
                      href={article.source_url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex items-center gap-1 font-bold text-[#C8102E] hover:underline break-all"
                    >
                      <span>मूल स्रोत लिंक देखें</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </p>
                )}
              </div>
            )}

            {/* Tags */}
            {tags.length > 0 && (
              <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 mr-1">
                  <Tag className="w-3.5 h-3.5 text-[#C8102E]" />
                  संबंधित विषय:
                </span>
                {tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="px-3 py-1 rounded-full bg-slate-100 hover:bg-[#0B192C] hover:text-white text-xs font-semibold text-[#0B192C] transition-colors"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-6">
              <ShareButtons title={article.title} url={fullUrl} />
            </div>

            {/* Related News Grid */}
            {related.length > 0 && (
              <section className="mt-10 pt-8 border-t-2 border-[#0B192C]">
                <h2 className="text-xl font-extrabold text-[#0B192C] mb-5">
                  संबंधित खबरें (Related News)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {related.map((item) => (
                    <NewsCard key={item.id} article={item} />
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5">
              <h2 className="text-base font-extrabold text-[#0B192C] border-b border-slate-200 pb-3 mb-3">
                सर्वाधिक पढ़ी गई खबरें
              </h2>
              <div className="divide-y divide-slate-200">
                {mostRead.map((item) => (
                  <NewsCard key={item.id} article={item} variant="compact" />
                ))}
              </div>
            </div>

            <div className="bg-[#0B192C] text-white rounded-lg p-5">
              <h3 className="text-base font-extrabold">S4 LIVE INDIA</h3>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                {settings.brand_slogan || "उत्तर प्रदेश की हर बड़ी खबर, हर जिले से।"}
              </p>
              <a
                href={settings.instagram_url || "https://www.instagram.com/s4liveindia/"}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block w-full text-center py-2 px-4 rounded bg-[#C8102E] hover:bg-[#a50c25] text-xs font-bold transition-colors"
              >
                Instagram पर फॉलो करें ({settings.instagram_handle || "@s4liveindia"})
              </a>
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
