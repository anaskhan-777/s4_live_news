"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Menu,
  X,
  ShieldCheck,
  Calendar,
  MapPin,
} from "lucide-react";
import { InstagramIcon, YoutubeIcon, FacebookIcon } from "./SocialIcons";
import { BrandLogo } from "./BrandLogo";
import type { SiteSettings } from "@/lib/queries";

interface SiteHeaderProps {
  settings: SiteSettings;
  activePath?: string;
}

const NAV_ITEMS = [
  { labelHi: "होम", labelEn: "Home", href: "/" },
  { labelHi: "ताज़ा यूपी", labelEn: "Latest UP", href: "/#latest-news" },
  { labelHi: "सभी 75 जिले", labelEn: "75 Districts", href: "/districts" },
  { labelHi: "राजनीति", labelEn: "Politics", href: "/category/rajniti" },
  { labelHi: "अपराध", labelEn: "Crime", href: "/category/apradh" },
  { labelHi: "सरकारी योजनाएं", labelEn: "Govt Schemes", href: "/category/sarkari-yojanaen" },
  { labelHi: "शिक्षा", labelEn: "Education", href: "/category/shiksha" },
  { labelHi: "रोजगार", labelEn: "Jobs", href: "/category/rojgar" },
  { labelHi: "जनसमस्याएं", labelEn: "Public Issues", href: "/category/jan-samasyayen" },
  { labelHi: "संपर्क", labelEn: "Contact", href: "/contact" },
];

export function SiteHeader({ settings, activePath = "/" }: SiteHeaderProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const todayHindi = new Intl.DateTimeFormat("hi-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const instagramUrl = settings.instagram_url || "https://www.instagram.com/s4liveindia/";
  const youtubeUrl = settings.youtube_url || "";
  const facebookUrl = settings.facebook_url || "";

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Top Utility Bar */}
      <div className="bg-[#0B192C] text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <span className="inline-flex items-center gap-1.5 text-slate-300 whitespace-nowrap">
              <Calendar className="w-3.5 h-3.5 text-[#C8102E]" />
              {todayHindi}
            </span>
            <span className="hidden md:inline text-slate-500">|</span>
            <span className="hidden md:inline truncate text-amber-300 font-bold">
              {settings.brand_slogan || "उत्तर प्रदेश की हर बड़ी खबर, हर जिले से।"}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/districts"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-[#C8102E] text-[11px] font-bold text-white transition-colors"
            >
              <MapPin className="w-3 h-3" />
              <span>यूपी 75 जिले</span>
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
              title="Admin CMS Login"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>एडमिन पैनल</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <BrandLogo
          logoUrl={settings.logo_url}
          siteName={settings.site_name}
          tagline={settings.tagline_hi}
        />

        {/* Right Actions: Social + Search + Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:flex items-center gap-1.5">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-semibold text-[#0B192C] hover:border-[#C8102E] hover:text-[#C8102E] transition-colors"
              aria-label="S4 LIVE INDIA Instagram"
            >
              <InstagramIcon className="w-4 h-4 text-[#C8102E]" />
              <span className="hidden md:inline">{settings.instagram_handle || "@s4liveindia"}</span>
            </a>

            {youtubeUrl ? (
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-md border border-slate-200 text-slate-700 hover:text-[#C8102E] hover:border-[#C8102E] transition-colors"
                aria-label="YouTube"
              >
                <YoutubeIcon className="w-4 h-4" />
              </a>
            ) : (
              <Link
                href="/#video-news"
                className="p-2 rounded-md border border-slate-200 text-slate-700 hover:text-[#C8102E] hover:border-[#C8102E] transition-colors"
                aria-label="Video News"
                title="वीडियो न्यूज़ देखें"
              >
                <YoutubeIcon className="w-4 h-4" />
              </Link>
            )}

            {facebookUrl ? (
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-md border border-slate-200 text-slate-700 hover:text-[#1877F2] hover:border-[#1877F2] transition-colors"
                aria-label="Facebook"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="inline-flex items-center justify-center p-2 rounded-md border border-slate-200 text-[#0B192C] hover:bg-slate-100 transition-colors"
            aria-label="समाचार खोजें"
            aria-expanded={searchOpen}
          >
            {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center p-2 rounded-md bg-[#0B192C] text-white hover:bg-[#1a2f4d] transition-colors"
            aria-label="मेनू खोलें"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Search Bar Drawer */}
      {searchOpen && (
        <div className="border-t border-slate-200 bg-slate-50">
          <form
            onSubmit={handleSearch}
            className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-slate-500 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="यूपी जिला, विषय या कीवर्ड खोजें (उदा. लखनऊ, वाराणसी, यूपी बोर्ड, पुलिस)..."
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm text-[#0B192C] focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
              autoFocus
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-semibold shrink-0 transition-colors"
            >
              खोजें
            </button>
          </form>
        </div>
      )}

      {/* Desktop Navigation Strip */}
      <nav
        aria-label="Primary Navigation"
        className="hidden lg:block border-t border-slate-200 bg-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-2 overflow-x-auto">
          <ul className="flex items-center gap-1 py-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? activePath === "/"
                  : activePath.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`inline-flex flex-col px-2.5 py-2 text-[13px] font-bold whitespace-nowrap border-b-2 transition-colors ${
                      isActive
                        ? "border-[#C8102E] text-[#C8102E]"
                        : "border-transparent text-[#0B192C] hover:text-[#C8102E] hover:border-slate-300"
                    }`}
                  >
                    <span>{item.labelHi}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/#categories-hub"
            className="text-xs font-bold text-slate-600 hover:text-[#C8102E] whitespace-nowrap px-2 py-1"
          >
            सभी 15 श्रेणियाँ →
          </Link>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white shadow-lg">
          <div className="px-4 py-3 space-y-3">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="जिला या खबर खोजें..."
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-md bg-[#C8102E] text-white text-sm font-semibold"
              >
                खोजें
              </button>
            </form>

            <div className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-md bg-slate-50 hover:bg-slate-100 text-sm font-bold text-[#0B192C]"
                >
                  <span>{item.labelHi}</span>
                  <span className="text-[11px] font-medium text-slate-500">{item.labelEn}</span>
                </Link>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#C8102E]"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>{settings.instagram_handle || "@s4liveindia"}</span>
              </a>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="font-semibold text-[#0B192C] underline"
              >
                एडमिन डैशबोर्ड
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
