import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  MapPin,
  ShieldAlert,
  Landmark,
  GraduationCap,
  Wrench,
  Camera,
} from "lucide-react";
import {
  getDistrictBySlug,
  getDistrictDashboardData,
  getDistricts,
  getPublishedArticles,
  getSiteSettings,
} from "@/lib/queries";
import { SiteHeader } from "@/components/SiteHeader";
import { BreakingNewsTicker } from "@/components/BreakingNewsTicker";
import { DistrictQuickBar } from "@/components/DistrictQuickBar";
import { DistrictLoadMore } from "@/components/DistrictLoadMore";
import { VideoNewsSection } from "@/components/VideoNewsSection";
import { NewsCard } from "@/components/NewsCard";
import { SiteFooter } from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const district = getDistrictBySlug(slug);
  if (!district) return { title: "जिला नहीं मिला | S4 LIVE INDIA" };
  return {
    title: `${district.name_hi} (${district.name_en}) समाचार — उत्तर प्रदेश`,
    description:
      district.description_hi ||
      `${district.name_hi} जिले की ताज़ा खबरें, अपराध, प्रशासन, शिक्षा, रोजगार और स्थानीय विकास समाचार।`,
    alternates: { canonical: `/district/${district.slug}` },
  };
}

export default async function DistrictPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const district = getDistrictBySlug(slug);
  if (!district) notFound();

  const settings = getSiteSettings();
  const allDistricts = getDistricts(true);
  const dashboard = getDistrictDashboardData(district.id);
  const { articles: pagedLatest, total } = getPublishedArticles({
    districtSlug: district.slug,
    limit: 9,
    offset: 0,
  });

  const sections = [
    {
      id: "crime",
      title: `${district.name_hi} अपराध और जनसुरक्षा`,
      subtitle: "Crime & Public Safety Updates",
      icon: ShieldAlert,
      items: dashboard.crime,
      catLink: "/category/apradh",
    },
    {
      id: "govt",
      title: `${district.name_hi} सरकार और प्रशासन`,
      subtitle: "Government & Administration News",
      icon: Landmark,
      items: dashboard.government,
      catLink: "/category/sarkari-yojanaen",
    },
    {
      id: "edu",
      title: `${district.name_hi} शिक्षा और रोजगार`,
      subtitle: "Education & Employment News",
      icon: GraduationCap,
      items: dashboard.educationJobs,
      catLink: "/category/shiksha",
    },
    {
      id: "dev",
      title: `${district.name_hi} विकास और स्थानीय जनसमस्याएं`,
      subtitle: "Local Development & Public Issues",
      icon: Wrench,
      items: dashboard.developmentIssues,
      catLink: "/category/jan-samasyayen",
    },
  ];

  const photoItems = dashboard.latest.filter((a) => Boolean(a.featured_image));

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={settings} activePath={`/district/${district.slug}`} />

      {/* Local + UP Breaking News */}
      <BreakingNewsTicker items={dashboard.localBreaking} />

      {/* Quick District Switcher */}
      <DistrictQuickBar districts={allDistricts} currentSlug={district.slug} />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-5">
            <Link href="/" className="hover:text-[#C8102E] font-semibold">होम</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/districts" className="hover:text-[#C8102E] font-semibold">
              उत्तर प्रदेश (75 जिले)
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-bold text-[#0B192C]">{district.name_hi}</span>
          </nav>

          {/* District Hero Header */}
          <div className="bg-[#0B192C] text-white rounded-xl p-6 sm:p-8 border-l-8 border-[#C8102E] mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#C8102E] text-xs font-extrabold mb-3">
                <MapPin className="w-3.5 h-3.5" />
                <span>{district.division_hi} • उत्तर प्रदेश</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold">
                {district.name_hi} समाचार ({district.name_en})
              </h1>
              <p className="text-sm text-slate-300 mt-2 max-w-2xl">
                {district.description_hi}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black text-amber-400">{total}</div>
              <div className="text-xs text-slate-300">प्रकाशित जिला खबरें</div>
            </div>
          </div>

          {/* Latest District News */}
          <section className="mb-12">
            <div className="flex items-center justify-between border-b-2 border-[#0B192C] pb-3 mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B192C]">
                  {district.name_hi} की ताज़ा खबरें (Latest News)
                </h2>
                <p className="text-xs text-slate-500">नवीनतम और स्रोत-सत्यापित समाचार</p>
              </div>
            </div>

            {pagedLatest.length > 0 ? (
              <DistrictLoadMore
                districtSlug={district.slug}
                initialArticles={pagedLatest}
                totalCount={total}
              />
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-3">
                <p className="text-sm font-bold text-slate-700">
                  {district.name_hi} जिले के लिए अभी कोई प्रकाशित समाचार उपलब्ध नहीं है।
                </p>
                <p className="text-xs text-slate-500">
                  एडमिन पैनल के NEWS DISCOVERY या नया समाचार पृष्ठ से {district.name_hi} जिले की वास्तविक खबरें प्रकाशित की जा सकती हैं।
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Link
                    href="/admin/discovery"
                    className="px-4 py-2 rounded bg-[#C8102E] text-white text-xs font-bold"
                  >
                    न्यूज़ डिस्कवरी से खोजें
                  </Link>
                  <Link
                    href="/districts"
                    className="px-4 py-2 rounded border border-slate-300 bg-white text-[#0B192C] text-xs font-bold"
                  >
                    अन्य जिला देखें
                  </Link>
                </div>
              </div>
            )}
          </section>

          {/* 4 Thematic District Sections */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {sections.map((sec) => {
              const Icon = sec.icon;
              return (
                <div
                  key={sec.id}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-5"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <Icon className="w-5 h-5 text-[#C8102E]" />
                      <div>
                        <h3 className="text-base font-extrabold text-[#0B192C]">
                          {sec.title}
                        </h3>
                        <span className="text-[11px] text-slate-500">{sec.subtitle}</span>
                      </div>
                    </div>
                    <Link
                      href={sec.catLink}
                      className="text-xs font-bold text-[#C8102E] hover:underline"
                    >
                      श्रेणी →
                    </Link>
                  </div>

                  {sec.items.length > 0 ? (
                    <div className="bg-white rounded-md border border-slate-200 px-3.5 divide-y divide-slate-200">
                      {sec.items.map((art) => (
                        <NewsCard key={art.id} article={art} variant="compact" />
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 py-5 text-center bg-white rounded border border-slate-200">
                      {district.name_hi} में इस श्रेणी की अगली अपडेट शीघ्र प्रकाशित होगी।
                    </p>
                  )}
                </div>
              );
            })}
          </section>

          {/* Photo Reports */}
          {photoItems.length > 0 && (
            <section className="mb-10">
              <div className="flex items-center gap-2 border-b-2 border-[#0B192C] pb-2.5 mb-5">
                <Camera className="w-5 h-5 text-[#C8102E]" />
                <h2 className="text-xl font-extrabold text-[#0B192C]">
                  {district.name_hi} फोटो रिपोर्ट्स (Photos)
                </h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {photoItems.slice(0, 4).map((item) => (
                  <Link
                    key={item.id}
                    href={`/news/${item.slug}`}
                    className="group relative aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100"
                  >
                    <img
                      src={item.featured_image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3">
                      <p className="text-xs font-bold text-white line-clamp-2">
                        {item.title}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Video Reports */}
        <VideoNewsSection
          videos={dashboard.videos}
          youtubeChannelUrl={settings.youtube_url}
        />
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
