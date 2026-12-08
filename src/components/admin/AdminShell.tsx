"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  PlusCircle,
  Radio,
  Video,
  Settings,
  Mail,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Radar,
  MapPin,
} from "lucide-react";

interface AdminShellProps {
  username: string;
  displayName: string;
  children: React.ReactNode;
}

const ADMIN_LINKS = [
  { href: "/admin", label: "डैशबोर्ड (Overview)", icon: LayoutDashboard, exact: true },
  { href: "/admin/discovery", label: "NEWS DISCOVERY", icon: Radar },
  { href: "/admin/articles", label: "सभी समाचार (Articles)", icon: Newspaper },
  { href: "/admin/articles/new", label: "नया समाचार लिखें", icon: PlusCircle },
  { href: "/admin/districts", label: "75 यूपी जिले (Districts)", icon: MapPin },
  { href: "/admin/breaking", label: "ब्रेकिंग न्यूज़ टिकर", icon: Radio },
  { href: "/admin/videos", label: "वीडियो न्यूज़ (YouTube)", icon: Video },
  { href: "/admin/messages", label: "पाठक संदेश (Inbox)", icon: Mail },
  { href: "/admin/settings", label: "होमपेज व साइट सेटिंग्स", icon: Settings },
];

export function AdminShell({ username, displayName, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden bg-[#0B192C] text-white px-4 py-3 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2.5 font-extrabold text-base tracking-tight">
          <img
            src="/images/s4-live-logo.jpg"
            alt="S4 LIVE INDIA"
            className="w-8 h-8 rounded-full object-cover border border-[#C8102E] bg-white"
          />
          <span>
            S4 LIVE <span className="text-[#C8102E]">INDIA</span>{" "}
            <span className="text-xs font-semibold text-slate-300">CMS</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen((p) => !p)}
          className="p-2 rounded bg-white/10"
          aria-label="Toggle Admin Menu"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "block" : "hidden"
        } lg:block w-full lg:w-64 bg-[#0B192C] text-slate-200 shrink-0 flex flex-col justify-between border-r border-slate-800`}
      >
        <div>
          <div className="hidden lg:flex items-center gap-3 px-5 py-4 border-b border-slate-800">
            <img
              src="/images/s4-live-logo.jpg"
              alt="S4 LIVE INDIA"
              className="w-10 h-10 rounded-full object-cover border-2 border-[#C8102E] bg-white shrink-0"
            />
            <div>
              <Link href="/admin" className="block font-extrabold text-base text-white leading-none">
                S4 LIVE <span className="text-[#C8102E]">INDIA</span>
              </Link>
              <p className="text-[11px] text-slate-400 mt-1">यूपी न्यूज़ CMS पैनल</p>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href) &&
                  !(item.href === "/admin/articles" && pathname === "/admin/articles/new");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#C8102E] text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="text-xs">
            <div className="font-bold text-white truncate">{displayName}</div>
            <div className="text-slate-400">@{username}</div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>लाइव साइट</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-red-950/60 hover:bg-[#C8102E] text-xs font-bold text-red-200 hover:text-white transition-colors"
              title="लॉगआउट"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </div>
      </div>
    </div>
  );
}
