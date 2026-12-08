import Link from "next/link";
import {
  Flame,
  TrendingUp,
  Eye,
  Clock,
  ArrowRight,
  Info,
  Hash,
  MapPin,
  ShieldCheck,
  Landmark,
  ShieldAlert,
  GraduationCap,
  Wrench,
  Sparkles,
} from "lucide-react";
import {
  getActiveBreakingNews,
  getActiveVideos,
  getArticlesByCategoryMap,
  getCategories,
  getDemoCounts,
  getDistrictsWithCounts,
  getHeroData,
  getMostReadArticles,
  getPublishedArticles,
  getSiteSettings,
  getTrendingArticles,
  getTrendingTopics,
} from "@/lib/queries";
import { formatHindiDateTime, formatShortDate } from "@/lib/utils";
import { SiteHeader } from "@/components/SiteHeader";
import { BreakingNewsTicker } from "@/components/BreakingNewsTicker";
import { DistrictQuickBar } from "@/components/DistrictQuickBar";
import { LatestNewsSection } from "@/components/LatestNewsSection";
import { VideoNewsSection } from "@/components/VideoNewsSection";
import { SocialMediaSection } from "@/components/SocialMediaSection";
import { SiteFooter } from "@/components/SiteFooter";
import { NewsCard } from "@/components/NewsCard";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getSiteSettings();
  const breakingItems = getActiveBreakingNews();
  const districts = getDistrictsWithCounts(true);
  const sideCount = Math.min(4, Math.max(2, Number(settings.hero_trending_count || 3)));
  const hero = getHeroData(sideCount);
  const excludeIds = [
    ...(hero.lead ? [hero.lead.id] : []),
    ...hero.side.map((a) => a.id),
  ];

  const latestInitialLimit = Math.min(
    12,
    Math.max(3, Number(settings.latest_initial_count || 6))
  );
  const latestData = getPublishedArticles({
    limit: latestInitialLimit,
    offset: 0,
    excludeIds,
  });

  const politicsData = getPublishedArticles({ categorySlug: "rajniti", limit: 3 });
  const crimeData = getPublishedArticles({ categorySlug: "apradh", limit: 3 });
  const govtData = getPublishedArticles({ categorySlug: "sarkari-yojanaen", limit: 3 });
  const eduJobsData = getPublishedArticles({
    categorySlugs: ["shiksha", "rojgar"],
    limit: 3,
  });
  const publicIssuesData = getPublishedArticles({
    categorySlugs: ["jan-samasyayen", "sadak-vikas", "swasthya"],
    limit: 3,
  });

  const trendingArticles = getTrendingArticles(5);
  const mostReadArticles = getMostReadArticles(5);
  const trendingTopics = getTrendingTopics(10);
  const categories = getCategories();
  const categoryArticlesMap = getArticlesByCategoryMap(3);
  const videos = getActiveVideos(6);
  const demoCounts = getDemoCounts();

  // Key UP districts for District-wise News section (prioritize districts with articles, then major UP hubs)
  const prioritySlugs = [
    "lucknow",
    "varanasi",
    "prayagraj",
    "kanpur-nagar",
    "ayodhya",
    "agra",
    "gorakhpur",
    "meerut",
    "gautam-buddha-nagar",
    "ghaziabad",
    "mathura",
    "jhansi",
  ];
  const sortedDistricts = [...districts].sort((a, b) => {
    if (b.article_count !== a.article_count) return b.article_count - a.article_count;
    const ai = prioritySlugs.indexOf(a.slug);
    const bi = prioritySlugs.indexOf(b.slug);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.sort_order - b.sort_order;
  });
  const showcaseDistricts = sortedDistricts.slice(0, 8);

  const thematicSections = [
    {
      key: "politics",
      show: settings.show_politics_section !== "false",
      titleHi: "राजनीति अपडेट्स (Political Updates)",
      href: "/category/rajniti",
      icon: Landmark,
      articles: politicsData.articles,
    },
    {
      key: "crime",
      show: settings.show_crime_section !== "false",
      titleHi: "अपराध एवं कानून-व्यवस्था (Crime News)",
      href: "/category/apradh",
      icon: ShieldAlert,
      articles: crimeData.articles,
    },
    {
      key: "govt",
      show: settings.show_govt_section !== "false",
      titleHi: "सरकारी योजनाएं एवं प्रशासन (Government Updates)",
      href: "/category/sarkari-yojanaen",
      icon: ShieldCheck,
      articles: govtData.articles,
    },
    {
      key: "edu_jobs",
      show: settings.show_education_jobs_section !== "false",
      titleHi: "शिक्षा एवं रोजगार (Education & Jobs)",
      href: "/category/shiksha",
      icon: GraduationCap,
      articles: eduJobsData.articles,
    },
    {
      key: "public_issues",
      show: settings.show_public_issues_section !== "false",
      titleHi: "स्थानीय जनसमस्याएं एवं विकास (Public Issues)",
      href: "/category/jan-samasyayen",
      icon: Wrench,
      articles: publicIssuesData.articles,
    },
  ].filter((s) => s.show && s.articles.length > 0);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={settings} activePath="/" />

      {settings.show_breaking_ticker !== "false" && (
        <BreakingNewsTicker items={breakingItems} />
      )}

      {/* Quick 75 UP Districts Selector Bar */}
      <DistrictQuickBar districts={districts} />

      {/* Demo Content Transparency Banner */}
      {demoCounts.articles > 0 && settings.show_demo_notice !== "false" && (
        <div className="bg-amber-50 border-b border-amber-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>प्रीव्यू सूचना:</strong> कुछ सामग्री डेमो प्रीव्यू है। एडमिन डैशबोर्ड के NEWS DISCOVERY से वास्तविक यूपी खबरें स्वीकृत कर प्रकाशित करें।
              </span>
            </div>
            <Link
              href="/admin/discovery"
              className="font-bold text-[#C8102E] hover:underline whitespace-nowrap"
            >
              NEWS DISCOVERY खोलें →
            </Link>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* Top Headlines / Hero News Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8">
          {hero.lead ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Featured Lead Story */}
              <article className="lg:col-span-8 group bg-white border border-slate-200 rounded-lg overflow-hidden shadow-2xs">
                <Link
                  href={`/news/${hero.lead.slug}`}
                  className="relative block aspect-[16/9] w-full overflow-hidden bg-slate-100"
                >
                  <img
                    src={hero.lead.featured_image || "/images/demo/default-news.svg"}
                    alt={hero.lead.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded bg-[#C8102E] text-white text-xs font-extrabold shadow">
                      {hero.lead.category_name_hi}
                    </span>
                    {hero.lead.district_name_hi && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0B192C]/90 text-white text-xs font-bold">
                        <MapPin className="w-3.5 h-3.5 text-amber-400" />
                        {hero.lead.district_name_hi}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded bg-white/95 text-[#0B192C] text-[11px] font-extrabold">
                      प्रमुख खबर
                    </span>
                  </div>
                  {hero.lead.is_demo === 1 && (
                    <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded bg-amber-400 text-[#0B192C] text-[11px] font-extrabold">
                      डेमो सामग्री
                    </span>
                  )}
                </Link>

                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-semibold mb-2.5">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#C8102E]" />
                      {formatHindiDateTime(
                        hero.lead.original_published_at ||
                          hero.lead.published_at ||
                          hero.lead.created_at
                      )}
                    </span>
                    <span>•</span>
                    <span>रिपोर्टर: {hero.lead.author_name}</span>
                    {hero.lead.source_name && (
                      <>
                        <span>•</span>
                        <span className="text-emerald-700 font-bold">
                          स्रोत: {hero.lead.source_name}
                        </span>
                      </>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] leading-tight group-hover:text-[#C8102E] transition-colors">
                    <Link href={`/news/${hero.lead.slug}`}>{hero.lead.title}</Link>
                  </h1>

                  {hero.lead.subtitle && (
                    <p className="mt-3 text-base text-slate-600 leading-relaxed">
                      {hero.lead.subtitle}
                    </p>
                  )}

                  <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 text-xs font-bold">
                      <Link
                        href={`/category/${hero.lead.category_slug}`}
                        className="text-[#0B192C] hover:text-[#C8102E]"
                      >
                        श्रेणी: {hero.lead.category_name_hi}
                      </Link>
                      {hero.lead.district_name_hi && hero.lead.district_slug && (
                        <Link
                          href={`/district/${hero.lead.district_slug}`}
                          className="text-[#C8102E] hover:underline"
                        >
                          जिला: {hero.lead.district_name_hi}
                        </Link>
                      )}
                    </div>
                    <Link
                      href={`/news/${hero.lead.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#C8102E] hover:text-[#0B192C] transition-colors"
                    >
                      <span>विस्तृत खबर पढ़ें</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>

              {/* Right Column: Top Headlines */}
              <aside className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 sm:p-5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-2">
                  <h2 className="text-base font-extrabold text-[#0B192C] flex items-center gap-2">
                    <Flame className="w-4 h-4 text-[#C8102E]" />
                    <span>शीर्ष सुर्खियाँ (Top Headlines)</span>
                  </h2>
                  <span className="text-[11px] font-bold uppercase text-[#C8102E]">
                    UP Live
                  </span>
                </div>

                {hero.side.length > 0 ? (
                  <div className="divide-y divide-slate-200">
                    {hero.side.map((item) => (
                      <NewsCard key={item.id} article={item} variant="compact" />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-4">
                    और सुर्खियाँ प्रकाशित करने पर यहाँ दिखाई देंगी।
                  </p>
                )}
              </aside>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 sm:p-10 text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8102E]/10 text-[#C8102E] text-xs font-extrabold">
                <Sparkles className="w-4 h-4" />
                <span>S4 LIVE INDIA — उत्तर प्रदेश न्यूज़ नेटवर्क</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C]">
                उत्तर प्रदेश की हर बड़ी खबर, हर जिले से।
              </h1>
              <p className="text-sm text-slate-600 max-w-2xl mx-auto">
                पोर्टल पर सभी 75 यूपी जिले और 15 समाचार श्रेणियां सक्रिय हैं। वास्तविक, स्रोत-सत्यापित समाचार लाने के लिए एडमिन पैनल के <strong>NEWS DISCOVERY</strong> में जाएं और खबरें स्वीकृत कर प्रकाशित करें।
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/admin/discovery"
                  className="px-5 py-2.5 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-bold"
                >
                  NEWS DISCOVERY से यूपी समाचार खोजें
                </Link>
                <Link
                  href="/admin/articles/new"
                  className="px-5 py-2.5 rounded-md bg-[#0B192C] hover:bg-slate-800 text-white text-sm font-bold"
                >
                  नया समाचार लिखें
                </Link>
              </div>
            </div>
          )}

          {/* Latest Uttar Pradesh News */}
          <LatestNewsSection
            initialArticles={latestData.articles}
            totalCount={latestData.total}
            excludeIds={excludeIds}
          />
        </section>

        {/* District-wise News Section (75 UP Districts Highlight) */}
        {settings.show_district_section !== "false" && (
          <section className="bg-slate-50 border-y border-slate-200 py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-7 bg-[#C8102E] rounded-full" />
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B192C] flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-[#C8102E]" />
                      <span>जिलेवार समाचार (District-wise UP News)</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      उत्तर प्रदेश के सभी 75 जिलों की समर्पित जिला खबरें
                    </p>
                  </div>
                </div>
                <Link
                  href="/districts"
                  className="px-4 py-2 rounded-md bg-[#0B192C] hover:bg-[#C8102E] text-white text-xs font-bold transition-colors"
                >
                  सभी 75 जिले देखें →
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {showcaseDistricts.map((dist) => (
                  <Link
                    key={dist.id}
                    href={`/district/${dist.slug}`}
                    className="group bg-white border border-slate-200 hover:border-[#C8102E] rounded-lg p-4 transition-all hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-[#C8102E]">{dist.division_hi}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {dist.article_count} खबरें
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0B192C] mt-2 group-hover:text-[#C8102E]">
                      {dist.name_hi}
                    </h3>
                    <p className="text-xs text-slate-500">{dist.name_en}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Dedicated UP Thematic Homepage Sections: Politics, Crime, Govt, Education & Jobs, Public Issues */}
        {thematicSections.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
            {thematicSections.map((sec) => {
              const Icon = sec.icon;
              return (
                <div key={sec.key} className="border-t border-slate-200 pt-8 first:border-t-0 first:pt-0">
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-1.5 h-7 bg-[#C8102E] rounded-full" />
                      <h2 className="text-xl font-extrabold text-[#0B192C] flex items-center gap-2">
                        <Icon className="w-5 h-5 text-[#C8102E]" />
                        <span>{sec.titleHi}</span>
                      </h2>
                    </div>
                    <Link
                      href={sec.href}
                      className="text-xs font-extrabold text-[#C8102E] hover:underline"
                    >
                      सभी देखें →
                    </Link>
                  </div>

                  {sec.articles.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {sec.articles.map((art) => (
                        <NewsCard key={art.id} article={art} />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-5 py-6 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
                      <span>इस खंड में अभी कोई स्वीकृत समाचार प्रकाशित नहीं है।</span>
                      <Link href="/admin/discovery" className="font-bold text-[#C8102E] hover:underline">
                        NEWS DISCOVERY से जोड़ें →
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* Trending News, Most Read & Trending Topics */}
        <section className="bg-slate-50 border-y border-slate-200 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0B192C] flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#C8102E]" />
                    <span>ट्रेंडिंग खबरें (Trending News)</span>
                  </h2>
                </div>
                {trendingArticles.length > 0 ? (
                  <div className="divide-y divide-slate-100">
                    {trendingArticles.map((art, i) => (
                      <article
                        key={art.id}
                        className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-4 group"
                      >
                        <span className="text-2xl font-black text-slate-300 group-hover:text-[#C8102E] transition-colors w-7 shrink-0 leading-none pt-1">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold mb-1">
                            <Link
                              href={`/category/${art.category_slug}`}
                              className="text-[#C8102E] hover:underline"
                            >
                              {art.category_name_hi}
                            </Link>
                            {art.district_name_hi && art.district_slug && (
                              <>
                                <span className="text-slate-300">•</span>
                                <Link
                                  href={`/district/${art.district_slug}`}
                                  className="text-[#0B192C] hover:underline"
                                >
                                  {art.district_name_hi}
                                </Link>
                              </>
                            )}
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-500 font-medium">
                              {formatShortDate(art.published_at || art.created_at)}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-[#0B192C] leading-snug group-hover:text-[#C8102E] transition-colors">
                            <Link href={`/news/${art.slug}`}>{art.title}</Link>
                          </h3>
                        </div>
                        <Link
                          href={`/news/${art.slug}`}
                          className="hidden sm:block w-24 h-16 rounded overflow-hidden shrink-0 bg-slate-100"
                        >
                          <img
                            src={art.featured_image || "/images/demo/default-news.svg"}
                            alt={art.title}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </Link>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-4">
                    ट्रेंडिंग खबरें प्रकाशित होने पर यहाँ दिखेंगी।
                  </p>
                )}
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                    <h2 className="text-lg font-extrabold text-[#0B192C] flex items-center gap-2">
                      <Eye className="w-5 h-5 text-[#C8102E]" />
                      <span>सर्वाधिक पढ़ी गई खबरें (Most Read)</span>
                    </h2>
                  </div>
                  {mostReadArticles.length > 0 ? (
                    <ul className="space-y-3">
                      {mostReadArticles.map((art) => (
                        <li
                          key={art.id}
                          className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
                        >
                          <Link
                            href={`/news/${art.slug}`}
                            className="text-sm font-bold text-[#0B192C] hover:text-[#C8102E] leading-snug block"
                          >
                            {art.title}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <span>{art.category_name_hi}</span>
                            {art.district_name_hi && <span>• {art.district_name_hi}</span>}
                            <span>• {art.views.toLocaleString("en-IN")} बार पढ़ा गया</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500">कोई डेटा उपलब्ध नहीं।</p>
                  )}
                </div>

                {trendingTopics.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
                    <h2 className="text-base font-extrabold text-[#0B192C] flex items-center gap-2 mb-3">
                      <Hash className="w-4 h-4 text-[#C8102E]" />
                      <span>ट्रेंडिंग विषय (Trending Topics)</span>
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {trendingTopics.map((topic) => (
                        <Link
                          key={topic}
                          href={`/search?q=${encodeURIComponent(topic)}`}
                          className="px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-[#C8102E] hover:text-white hover:border-[#C8102E] text-xs font-bold text-[#0B192C] transition-colors"
                        >
                          # {topic}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Video News & Ground Reporting */}
        {settings.show_video_section !== "false" && (
          <VideoNewsSection videos={videos} youtubeChannelUrl={settings.youtube_url} />
        )}

        {/* All 15 UP News Categories Hub */}
        <section id="categories-hub" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-8 bg-[#C8102E] rounded-full" />
              <div>
                <h2 className="text-2xl font-extrabold text-[#0B192C]">
                  उत्तर प्रदेश समाचार श्रेणियाँ (All 15 Categories)
                </h2>
                <p className="text-xs text-slate-500">
                  राजनीति, अपराध, सरकारी योजनाएं, शिक्षा, रोजगार, स्वास्थ्य, किसान, विकास, मौसम, व्यापार, धर्म, जनसमस्याएं और खेल
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const catArticles = categoryArticlesMap[cat.slug] || [];
              return (
                <div
                  key={cat.id}
                  className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between border-b-2 border-[#0B192C] pb-2.5 mb-3">
                      <div>
                        <h3 className="text-base font-extrabold text-[#0B192C]">
                          {cat.name_hi}
                        </h3>
                        <span className="text-[11px] font-semibold text-slate-500 uppercase">
                          {cat.name_en}
                        </span>
                      </div>
                      <Link
                        href={`/category/${cat.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#C8102E] hover:underline"
                      >
                        <span>सभी देखें</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {catArticles.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {catArticles.map((art) => (
                          <Link
                            key={art.id}
                            href={`/news/${art.slug}`}
                            className="block py-2.5 group"
                          >
                            <div className="text-sm font-bold text-[#0B192C] group-hover:text-[#C8102E] leading-snug line-clamp-2">
                              {art.title}
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                              {art.district_name_hi && (
                                <span className="font-semibold text-[#C8102E]">
                                  {art.district_name_hi}
                                </span>
                              )}
                              <span>{formatShortDate(art.published_at || art.created_at)}</span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 py-4 text-center bg-slate-50 rounded">
                        {cat.description_hi}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Social Media Integration Section */}
        {settings.show_social_section !== "false" && (
          <SocialMediaSection settings={settings} />
        )}
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
