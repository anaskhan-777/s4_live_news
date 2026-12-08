"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Save,
  Send,
  Clock,
  Upload,
  Loader2,
  ArrowLeft,
  Image as ImageIcon,
  ShieldCheck,
} from "lucide-react";
import { YoutubeIcon } from "../SocialIcons";
import type { Article, Category, District } from "@/lib/queries";
import { extractYouTubeId, getYouTubeThumbnail, slugifyHeadline } from "@/lib/utils";

interface ArticleEditorProps {
  categories: Category[];
  districts: District[];
  article?: Article | null;
  defaultAuthor?: string;
}

function toLocalDatetimeValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function ArticleEditor({
  categories,
  districts,
  article,
  defaultAuthor = "S4 Live Desk",
}: ArticleEditorProps) {
  const router = useRouter();
  const isEditing = Boolean(article);

  const [title, setTitle] = useState(article?.title || "");
  const [slug, setSlug] = useState(article?.slug || "");
  const [subtitle, setSubtitle] = useState(article?.subtitle || "");
  const [content, setContent] = useState(article?.content || "");
  const [categoryId, setCategoryId] = useState<number>(
    article?.category_id || categories[0]?.id || 1
  );
  const [districtId, setDistrictId] = useState<string>(
    article?.district_id ? String(article.district_id) : ""
  );
  const [authorName, setAuthorName] = useState(article?.author_name || defaultAuthor);
  const [sourceName, setSourceName] = useState(article?.source_name || "");
  const [sourceUrl, setSourceUrl] = useState(article?.source_url || "");
  const [verificationStatus, setVerificationStatus] = useState<"confirmed" | "developing">(
    article?.verification_status === "developing" ? "developing" : "confirmed"
  );
  const [featuredImage, setFeaturedImage] = useState(
    article?.featured_image || "/images/demo/default-news.svg"
  );
  const [imageCaption, setImageCaption] = useState(article?.image_caption || "");
  const [youtubeUrl, setYoutubeUrl] = useState(article?.youtube_url || "");
  const [tags, setTags] = useState(article?.tags || "");
  const [isFeatured, setIsFeatured] = useState(article?.is_featured === 1);
  const [isTrending, setIsTrending] = useState(article?.is_trending === 1);
  const [scheduledAt, setScheduledAt] = useState(
    toLocalDatetimeValue(article?.scheduled_at)
  );
  const [metaTitle, setMetaTitle] = useState(article?.meta_title || "");
  const [metaDescription, setMetaDescription] = useState(article?.meta_description || "");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const ytId = extractYouTubeId(youtubeUrl);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "चित्र अपलोड करने में विफल।");
      } else {
        setFeaturedImage(data.url);
      }
    } catch {
      setError("चित्र अपलोड नेटवर्क त्रुटि।");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (status: "draft" | "published" | "scheduled") => {
    setError("");
    setSuccessMsg("");
    if (!title.trim() || !content.trim()) {
      setError("कृपया समाचार शीर्षक और पूरा विवरण दर्ज करें।");
      return;
    }
    if (status === "scheduled" && !scheduledAt) {
      setError("शेड्यूल करने के लिए दिनांक और समय चुनें।");
      return;
    }

    setSaving(true);
    try {
      const endpoint = isEditing
        ? `/api/admin/articles/${article!.id}`
        : "/api/admin/articles";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: slug.trim() || slugifyHeadline(title),
          subtitle,
          content,
          category_id: categoryId,
          district_id: districtId ? Number(districtId) : null,
          author_name: authorName,
          source_name: sourceName,
          source_url: sourceUrl,
          verification_status: verificationStatus,
          featured_image: featuredImage,
          image_caption: imageCaption,
          youtube_url: youtubeUrl,
          tags,
          is_featured: isFeatured,
          is_trending: isTrending,
          status,
          scheduled_at: status === "scheduled" ? new Date(scheduledAt).toISOString() : null,
          meta_title: metaTitle || title,
          meta_description: metaDescription || subtitle,
          is_demo: false,
        }),
      });

      const data = (await res.json()) as { ok?: boolean; id?: number; error?: string };
      if (!res.ok) {
        setError(data.error || "समाचार सहेजने में त्रुटि।");
      } else {
        setSuccessMsg(
          status === "published"
            ? "समाचार सफलतापूर्वक प्रकाशित हो गया है!"
            : status === "scheduled"
            ? "समाचार सफलतापूर्वक शेड्यूल हो गया है!"
            : "ड्राफ्ट सहेजा गया।"
        );
        router.push("/admin/articles");
        router.refresh();
      }
    } catch {
      setError("नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/articles"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-[#C8102E]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>सभी समाचारों पर वापस जाएं</span>
        </Link>
      </div>

      {error && (
        <div className="p-3.5 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Editor Column */}
        <div className="lg:col-span-8 space-y-5 bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
          <div>
            <label className="block text-xs font-bold text-[#0B192C] mb-1.5">
              समाचार शीर्षक (Hindi Headline) *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!isEditing && !slug) {
                  setSlug(slugifyHeadline(e.target.value));
                }
              }}
              placeholder="मुख्य हिंदी हेडलाइन लिखें..."
              className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-base font-bold text-[#0B192C] focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B192C] mb-1.5">
              संक्षिप्त विवरण / उप-शीर्षक (Short Description / Excerpt)
            </label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="खबर का संक्षिप्त सारांश (2-3 पंक्तियाँ)..."
              className="w-full px-3.5 py-2 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B192C] mb-1.5">
              पूरा समाचार विवरण (Full Article Content) *
            </label>
            <p className="text-[11px] text-slate-500 mb-2">
              नए पैराग्राफ के लिए दो बार Enter दबाएं।
            </p>
            <textarea
              rows={13}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="यहाँ पूरा समाचार लिखें..."
              className="w-full px-3.5 py-3 rounded-md border border-slate-300 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            />
          </div>

          {/* Source & Verification Attribution */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <h3 className="text-sm font-extrabold text-[#0B192C] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>स्रोत एवं सत्यापन विवरण (Source Attribution)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  मूल स्रोत का नाम (Source Name)
                </label>
                <input
                  type="text"
                  value={sourceName}
                  onChange={(e) => setSourceName(e.target.value)}
                  placeholder="उदा. PIB / UP Police / ग्राउंड रिपोर्ट"
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  मूल स्रोत URL (Source Link)
                </label>
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  सत्यापन स्थिति
                </label>
                <select
                  value={verificationStatus}
                  onChange={(e) =>
                    setVerificationStatus(
                      e.target.value === "developing" ? "developing" : "confirmed"
                    )
                  }
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs bg-white font-semibold"
                >
                  <option value="confirmed">पुष्ट समाचार (Confirmed)</option>
                  <option value="developing">विकासशील खबर (Developing)</option>
                </select>
              </div>
            </div>
          </div>

          {/* SEO Section */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <h3 className="text-sm font-extrabold text-[#0B192C]">SEO सेटिंग्स</h3>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                SEO-Friendly URL Slug
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">/news/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="auto-generated-slug"
                  className="flex-1 px-3 py-2 rounded-md border border-slate-300 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => setSlug(slugifyHeadline(title))}
                  className="px-3 py-2 rounded border border-slate-300 text-xs font-bold hover:bg-slate-50"
                >
                  ऑटो बनाएं
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Meta Title
                </label>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="सर्च इंजन शीर्षक"
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Meta Description
                </label>
                <input
                  type="text"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="सर्च इंजन विवरण"
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Controls Column */}
        <div className="lg:col-span-4 space-y-5">
          {/* Publish Controls */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-extrabold text-[#0B192C] border-b border-slate-200 pb-2.5">
              प्रकाशन नियंत्रण (Publish)
            </h2>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave("published")}
                className="w-full py-2.5 px-4 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>तुरंत प्रकाशित करें (Publish)</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave("draft")}
                className="w-full py-2 px-4 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-[#0B192C] text-xs font-bold flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>ड्राफ्ट के रूप में सहेजें (Save Draft)</span>
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                भविष्य के लिए शेड्यूल करें (Schedule)
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs"
              />
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave("scheduled")}
                className="w-full py-2 px-4 rounded-md bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2"
              >
                <Clock className="w-4 h-4" />
                <span>शेड्यूल सेट करें</span>
              </button>
            </div>
          </div>

          {/* District, Category, Reporter, Flags */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0B192C] mb-1">
                उत्तर प्रदेश जिला (75 Districts)
              </label>
              <select
                value={districtId}
                onChange={(e) => setDistrictId(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm bg-white font-semibold"
              >
                <option value="">-- राज्यव्यापी / सामान्य यूपी समाचार --</option>
                {districts.map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {d.name_hi} ({d.name_en})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B192C] mb-1">
                श्रेणी (Category) *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm bg-white font-semibold"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_hi} ({c.name_en})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B192C] mb-1">
                रिपोर्टर / लेखक का नाम
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="उदा. S4 Live Desk"
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B192C] mb-1">
                टैग्स (कॉमा से अलग करें)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="लखनऊ,यूपी सरकार,जनहित"
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm"
              />
            </div>

            <div className="pt-2 space-y-2">
              <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#C8102E]"
                />
                <span>हीरो / प्रमुख समाचार में दिखाएं (Featured)</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B192C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTrending}
                  onChange={(e) => setIsTrending(e.target.checked)}
                  className="w-4 h-4 accent-[#C8102E]"
                />
                <span>ट्रेंडिंग न्यूज़ में शामिल करें (Trending)</span>
              </label>
            </div>
          </div>

          {/* Featured Image Upload */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-[#0B192C] flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-[#C8102E]" />
              <span>समाचार चित्र (Featured Image)</span>
            </h3>

            <div className="aspect-video rounded-md overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={featuredImage || "/images/demo/default-news.svg"}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            </div>

            <label className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-md border border-dashed border-slate-400 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#0B192C] cursor-pointer">
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>अपलोड हो रहा है...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 text-[#C8102E]" />
                  <span>मूल समाचार चित्र अपलोड करें</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                या चित्र URL पेस्ट करें
              </label>
              <input
                type="text"
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                placeholder="/api/media/... या https://..."
                className="w-full px-3 py-1.5 rounded border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                चित्र कैप्शन (वैकल्पिक)
              </label>
              <input
                type="text"
                value={imageCaption}
                onChange={(e) => setImageCaption(e.target.value)}
                placeholder="फोटो विवरण..."
                className="w-full px-3 py-1.5 rounded border border-slate-300 text-xs"
              />
            </div>
          </div>

          {/* YouTube Video Link */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-[#0B192C] flex items-center gap-1.5">
              <YoutubeIcon className="w-4 h-4 text-[#C8102E]" />
              <span>YouTube वीडियो लिंक (वैकल्पिक)</span>
            </h3>
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs"
            />
            {ytId && (
              <div className="rounded overflow-hidden border border-slate-200">
                <img
                  src={getYouTubeThumbnail(ytId)}
                  alt="YouTube thumbnail"
                  className="w-full aspect-video object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
