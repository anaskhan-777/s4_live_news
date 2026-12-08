import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getSiteSettings } from "@/lib/queries";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

interface PolicyPageShellProps {
  titleHi: string;
  titleEn: string;
  activePath: string;
  children: React.ReactNode;
}

export function PolicyPageShell({
  titleHi,
  titleEn,
  activePath,
  children,
}: PolicyPageShellProps) {
  const settings = getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={settings} activePath={activePath} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-5">
          <Link href="/" className="hover:text-[#C8102E] font-semibold">होम</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-[#0B192C]">{titleHi}</span>
        </nav>

        <div className="border-b-2 border-[#0B192C] pb-4 mb-6">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#C8102E]">
            {titleEn}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] mt-1">
            {titleHi}
          </h1>
        </div>

        <div className="space-y-5 text-slate-700 leading-relaxed text-base">
          {children}
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
