"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, User, Loader2, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "लॉगिन विफल रहा।");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="bg-[#0B192C] px-6 py-6 text-white border-b-4 border-[#C8102E]">
          <div className="flex items-center gap-3.5">
            <img
              src="/images/s4-live-logo.jpg"
              alt="S4 LIVE INDIA"
              className="w-12 h-12 rounded-full object-cover border-2 border-[#C8102E] bg-white shrink-0"
            />
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                S4 LIVE <span className="text-[#C8102E]">INDIA</span>
              </h1>
              <p className="text-xs text-slate-300">उत्तर प्रदेश संपादकीय CMS एवं एडमिन लॉगिन</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#0B192C] mb-1.5">
              यूज़रनेम (Username)
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B192C] mb-1.5">
              पासवर्ड (Password)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>सत्यापित हो रहा है...</span>
              </>
            ) : (
              <span>एडमिन पैनल में प्रवेश करें</span>
            )}
          </button>

          <div className="pt-3 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#C8102E]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>न्यूज़ पोर्टल पर वापस जाएं</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
