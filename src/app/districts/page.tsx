import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import { getDistrictsWithCounts, getSiteSettings } from "@/lib/queries";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { DistrictsDirectoryClient } from "@/components/DistrictsDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "उत्तर प्रदेश के सभी 75 जिले (All 75 UP Districts)",
  description:
    "S4 LIVE INDIA पर उत्तर प्रदेश के सभी 75 जिलों की ताज़ा खबरें, प्रशासन, अपराध, शिक्षा और रोजगार अपडेट।",
  alternates: { canonical: "/districts" },
};

export default function DistrictsDirectoryPage() {
  const settings = getSiteSettings();
  const districts = getDistrictsWithCounts(true);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={settings} activePath="/districts" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-5">
          <Link href="/" className="hover:text-[#C8102E] font-semibold">होम</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-[#0B192C]">उत्तर प्रदेश के सभी 75 जिले</span>
        </nav>

        <div className="border-b-2 border-[#0B192C] pb-4 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#C8102E]">
              <MapPin className="w-4 h-4" />
              Uttar Pradesh 75 Districts Coverage
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] mt-1">
              उत्तर प्रदेश के सभी 75 जिलों के समाचार
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              अपने जिले की ताज़ा खबरें, पुलिस एवं प्रशासनिक अपडेट, शिक्षा, रोजगार और स्थानीय विकास समाचार चुनें।
            </p>
          </div>
          <span className="px-3 py-1 rounded bg-[#0B192C] text-white text-xs font-extrabold">
            कुल {districts.length} जिले सक्रिय
          </span>
        </div>

        <DistrictsDirectoryClient districts={districts} />
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
