"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Upload, Loader2, CheckCircle2, Shield } from "lucide-react";
import type { SiteSettings } from "@/lib/queries";

export function SettingsManager({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const updateField = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setMsg({ type: "err", text: data.error || "लोगो अपलोड विफल।" });
      } else {
        updateField("logo_url", data.url);
        setMsg({
          type: "ok",
          text: "लोगो अपलोड हो गया — लागू करने के लिए 'सेटिंग्स सहेजें' दबाएं।",
        });
      }
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const payload: {
        settings: SiteSettings;
        passwordChange?: { currentPassword: string; newPassword: string };
      } = { settings };

      if (newPassword.trim()) {
        payload.passwordChange = {
          currentPassword,
          newPassword: newPassword.trim(),
        };
      }

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setMsg({ type: "err", text: data.error || "सेटिंग्स सहेजने में त्रुटि।" });
      } else {
        setMsg({ type: "ok", text: "सभी सेटिंग्स सफलतापूर्वक सहेजी गईं।" });
        setCurrentPassword("");
        setNewPassword("");
        router.refresh();
      }
    } catch {
      setMsg({ type: "err", text: "नेटवर्क त्रुटि।" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {msg && (
        <div
          className={`p-3.5 rounded-md text-sm font-bold flex items-center gap-2 ${
            msg.type === "ok"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-red-50 border border-red-200 text-red-800"
          }`}
        >
          {msg.type === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Brand Identity & Logo */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-extrabold text-[#0B192C] border-b border-slate-200 pb-2.5">
          ब्रांड पहचान एवं लोगो (Brand &amp; Logo)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700">
              आधिकारिक वेबसाइट लोगो (Instagram / Brand Logo अपलोड करें)
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#0B192C] cursor-pointer">
                {uploadingLogo ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4 text-[#C8102E]" />
                )}
                <span>नया लोगो अपलोड करें</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {settings.logo_url && (
                <button
                  type="button"
                  onClick={() => updateField("logo_url", "")}
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  डिफ़ॉल्ट लोगो पर रीसेट करें
                </button>
              )}
            </div>
            <input
              type="text"
              value={settings.logo_url || ""}
              onChange={(e) => updateField("logo_url", e.target.value)}
              placeholder="/api/media/... या खाली छोड़ें"
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs"
            />
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center min-h-[90px]">
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt="Custom Logo Preview"
                className="max-h-16 w-auto object-contain"
              />
            ) : (
              <img
                src="/images/s4-live-logo.jpg"
                alt="Official S4 LIVE INDIA Logo"
                className="h-16 w-16 rounded-full object-cover border-2 border-[#C8102E]"
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              टैगलाइन (Tagline)
            </label>
            <input
              type="text"
              value={settings.tagline_hi || ""}
              onChange={(e) => updateField("tagline_hi", e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ब्रांड स्लोगन (Slogan)
            </label>
            <input
              type="text"
              value={settings.brand_slogan || ""}
              onChange={(e) => updateField("brand_slogan", e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            हमारे बारे में संक्षिप्त परिचय (Footer About Text)
          </label>
          <textarea
            rows={3}
            value={settings.about_summary_hi || ""}
            onChange={(e) => updateField("about_summary_hi", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
          />
        </div>
      </section>

      {/* Homepage Layout Control */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-extrabold text-[#0B192C] border-b border-slate-200 pb-2.5">
          होमपेज सामग्री नियंत्रण (Homepage Management)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.show_breaking_ticker !== "false"}
              onChange={(e) =>
                updateField("show_breaking_ticker", e.target.checked ? "true" : "false")
              }
              className="w-4 h-4 accent-[#C8102E]"
            />
            <span>ब्रेकिंग न्यूज़ टिकर दिखाएं</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.show_district_section !== "false"}
              onChange={(e) =>
                updateField("show_district_section", e.target.checked ? "true" : "false")
              }
              className="w-4 h-4 accent-[#C8102E]"
            />
            <span>जिलेवार समाचार (District-wise UP News) दिखाएं</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.show_politics_section !== "false"}
              onChange={(e) =>
                updateField("show_politics_section", e.target.checked ? "true" : "false")
              }
              className="w-4 h-4 accent-[#C8102E]"
            />
            <span>राजनीति अपडेट्स सेक्शन दिखाएं</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.show_crime_section !== "false"}
              onChange={(e) =>
                updateField("show_crime_section", e.target.checked ? "true" : "false")
              }
              className="w-4 h-4 accent-[#C8102E]"
            />
            <span>अपराध समाचार सेक्शन दिखाएं</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.show_govt_section !== "false"}
              onChange={(e) =>
                updateField("show_govt_section", e.target.checked ? "true" : "false")
              }
              className="w-4 h-4 accent-[#C8102E]"
            />
            <span>सरकारी योजनाएं सेक्शन दिखाएं</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.show_education_jobs_section !== "false"}
              onChange={(e) =>
                updateField("show_education_jobs_section", e.target.checked ? "true" : "false")
              }
              className="w-4 h-4 accent-[#C8102E]"
            />
            <span>शिक्षा एवं रोजगार सेक्शन दिखाएं</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.show_public_issues_section !== "false"}
              onChange={(e) =>
                updateField("show_public_issues_section", e.target.checked ? "true" : "false")
              }
              className="w-4 h-4 accent-[#C8102E]"
            />
            <span>स्थानीय जनसमस्याएं सेक्शन दिखाएं</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.show_video_section !== "false"}
              onChange={(e) =>
                updateField("show_video_section", e.target.checked ? "true" : "false")
              }
              className="w-4 h-4 accent-[#C8102E]"
            />
            <span>वीडियो न्यूज़ सेक्शन दिखाएं</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.show_social_section !== "false"}
              onChange={(e) =>
                updateField("show_social_section", e.target.checked ? "true" : "false")
              }
              className="w-4 h-4 accent-[#C8102E]"
            />
            <span>सोशल मीडिया सेक्शन दिखाएं</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.show_demo_notice !== "false"}
              onChange={(e) =>
                updateField("show_demo_notice", e.target.checked ? "true" : "false")
              }
              className="w-4 h-4 accent-[#C8102E]"
            />
            <span>डेमो सामग्री सूचना पट्टी दिखाएं</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              हीरो के बगल में ट्रेंडिंग कार्ड्स संख्या (2-4)
            </label>
            <input
              type="number"
              min={2}
              max={4}
              value={settings.hero_trending_count || "3"}
              onChange={(e) => updateField("hero_trending_count", e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ताज़ा खबरें प्रारंभिक कार्ड संख्या (3-12)
            </label>
            <input
              type="number"
              min={3}
              max={12}
              value={settings.latest_initial_count || "6"}
              onChange={(e) => updateField("latest_initial_count", e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Social Media & Contact Details */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-extrabold text-[#0B192C] border-b border-slate-200 pb-2.5">
          सोशल मीडिया एवं संपर्क जानकारी (Official Links &amp; Contact)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Instagram Handle
            </label>
            <input
              type="text"
              value={settings.instagram_handle || ""}
              onChange={(e) => updateField("instagram_handle", e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Instagram URL
            </label>
            <input
              type="url"
              value={settings.instagram_url || ""}
              onChange={(e) => updateField("instagram_url", e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              YouTube Channel URL
            </label>
            <input
              type="url"
              value={settings.youtube_url || ""}
              onChange={(e) => updateField("youtube_url", e.target.value)}
              placeholder="https://youtube.com/@..."
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Facebook Page URL
            </label>
            <input
              type="url"
              value={settings.facebook_url || ""}
              onChange={(e) => updateField("facebook_url", e.target.value)}
              placeholder="https://facebook.com/..."
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              आधिकारिक ईमेल (Official Email)
            </label>
            <input
              type="email"
              value={settings.contact_email || ""}
              onChange={(e) => updateField("contact_email", e.target.value)}
              placeholder="newsdesk@..."
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              संपर्क नंबर (Phone)
            </label>
            <input
              type="text"
              value={settings.contact_phone || ""}
              onChange={(e) => updateField("contact_phone", e.target.value)}
              placeholder="+91 ..."
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            कार्यालय पता (Office Address)
          </label>
          <input
            type="text"
            value={settings.office_address || ""}
            onChange={(e) => updateField("office_address", e.target.value)}
            placeholder="कार्यालय का पूरा पता..."
            className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
          />
        </div>
      </section>

      {/* Google Analytics & Security */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-extrabold text-[#0B192C] border-b border-slate-200 pb-2.5 flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#C8102E]" />
          <span>Google Analytics एवं सुरक्षा (Analytics &amp; Password)</span>
        </h2>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Google Analytics 4 Measurement ID (उदा. G-XXXXXXXXXX)
          </label>
          <input
            type="text"
            value={settings.ga_measurement_id || ""}
            onChange={(e) => updateField("ga_measurement_id", e.target.value)}
            placeholder="G-XXXXXXXXXX"
            className="w-full max-w-sm px-3 py-2 rounded-md border border-slate-300 text-sm font-mono"
          />
        </div>

        <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              वर्तमान पासवर्ड (पासवर्ड बदलने के लिए)
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="वर्तमान पासवर्ड"
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              नया पासवर्ड (न्यूनतम 8 अक्षर)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="नया पासवर्ड"
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
        </div>
      </section>

      <div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-extrabold shadow-xs disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>सभी सेटिंग्स सहेजें</span>
        </button>
      </div>
    </form>
  );
}
