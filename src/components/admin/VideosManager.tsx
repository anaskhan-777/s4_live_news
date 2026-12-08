"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Power, Loader2, MapPin } from "lucide-react";
import { YoutubeIcon } from "../SocialIcons";
import type { District, VideoItem } from "@/lib/queries";
import { extractYouTubeId, getYouTubeThumbnail } from "@/lib/utils";

export function VideosManager({
  initialVideos,
  districts,
}: {
  initialVideos: VideoItem[];
  districts: District[];
}) {
  const router = useRouter();
  const [videos, setVideos] = useState<VideoItem[]>(initialVideos);
  const [title, setTitle] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [categoryLabel, setCategoryLabel] = useState("ग्राउंड रिपोर्ट");
  const [districtId, setDistrictId] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [description, setDescription] = useState("");
  const [isGroundReport, setIsGroundReport] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const previewId = extractYouTubeId(youtubeUrl);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const distIdNum = districtId ? Number(districtId) : null;
      const res = await fetch("/api/admin/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          youtube_url: youtubeUrl,
          category_label: categoryLabel,
          district_id: distIdNum,
          source_name: sourceName,
          description,
          is_ground_report: isGroundReport,
          is_active: true,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        id?: number;
        youtube_id?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "वीडियो जोड़ने में त्रुटि।");
      } else {
        const distName =
          districts.find((d) => d.id === distIdNum)?.name_hi || null;
        setVideos((prev) => [
          {
            id: data.id || Date.now(),
            title: title.trim(),
            youtube_url: youtubeUrl.trim(),
            youtube_id: data.youtube_id || "",
            category_label: categoryLabel.trim(),
            description: description.trim(),
            district_id: distIdNum,
            district_name_hi: distName,
            source_name: sourceName.trim(),
            is_ground_report: isGroundReport ? 1 : 0,
            is_active: 1,
            is_demo: 0,
            published_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        setTitle("");
        setYoutubeUrl("");
        setDescription("");
        setDistrictId("");
        setSourceName("");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (vid: VideoItem) => {
    const next = vid.is_active === 1 ? false : true;
    const res = await fetch(`/api/admin/videos/${vid.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: next }),
    });
    if (res.ok) {
      setVideos((prev) =>
        prev.map((x) => (x.id === vid.id ? { ...x, is_active: next ? 1 : 0 } : x))
      );
      router.refresh();
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("क्या आप इस वीडियो को हटाना चाहते हैं?")) return;
    const res = await fetch(`/api/admin/videos/${id}`, { method: "DELETE" });
    if (res.ok) {
      setVideos((prev) => prev.filter((x) => x.id !== id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
      >
        <h2 className="text-base font-extrabold text-[#0B192C] flex items-center gap-2">
          <YoutubeIcon className="w-5 h-5 text-[#C8102E]" />
          <span>नया YouTube वीडियो जोड़ें</span>
        </h2>

        {error && (
          <div className="p-3 rounded bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              वीडियो शीर्षक *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ग्राउंड रिपोर्ट का हिंदी शीर्षक..."
              className="w-full px-3.5 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              YouTube वीडियो URL या Video ID *
            </label>
            <input
              type="text"
              required
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... या https://youtu.be/..."
              className="w-full px-3.5 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              जिला (वैकल्पिक)
            </label>
            <select
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-md border border-slate-300 text-sm bg-white"
            >
              <option value="">-- राज्यव्यापी (संपूर्ण यूपी) --</option>
              {districts.map((d) => (
                <option key={d.id} value={String(d.id)}>
                  {d.name_hi} ({d.name_en})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              लेबल / श्रेणी
            </label>
            <input
              type="text"
              value={categoryLabel}
              onChange={(e) => setCategoryLabel(e.target.value)}
              placeholder="ग्राउंड रिपोर्ट / न्यूज़ बुलेटिन"
              className="w-full px-3.5 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              चैनल / स्रोत नाम
            </label>
            <input
              type="text"
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              placeholder="S4 LIVE INDIA / आधिकारिक YouTube"
              className="w-full px-3.5 py-2 rounded-md border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center">
          <label className="flex items-center gap-2 text-sm font-bold text-[#0B192C] cursor-pointer">
            <input
              type="checkbox"
              checked={isGroundReport}
              onChange={(e) => setIsGroundReport(e.target.checked)}
              className="w-4 h-4 accent-[#C8102E]"
            />
            <span>ग्राउंड रिपोर्ट के रूप में चिह्नित करें</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            संक्षिप्त विवरण (वैकल्पिक)
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 rounded-md border border-slate-300 text-sm"
          />
        </div>

        {previewId && (
          <div className="max-w-xs rounded overflow-hidden border border-slate-200">
            <img
              src={getYouTubeThumbnail(previewId)}
              alt="Preview"
              className="w-full aspect-video object-cover"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-bold disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          <span>वीडियो जोड़ें</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {videos.map((vid) => (
          <div
            key={vid.id}
            className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="aspect-video bg-slate-900 relative">
                <img
                  src={
                    vid.youtube_id
                      ? getYouTubeThumbnail(vid.youtube_id)
                      : "/images/demo/default-news.svg"
                  }
                  alt={vid.title}
                  className="w-full h-full object-cover"
                />
                {vid.is_demo === 1 && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-amber-400 text-[#0B192C] text-[10px] font-extrabold">
                    डेमो प्लेसहोल्डर
                  </span>
                )}
              </div>
              <div className="p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-[#C8102E]">
                    {vid.category_label}
                  </span>
                  {vid.district_name_hi && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B192C]">
                      <MapPin className="w-3 h-3" />
                      {vid.district_name_hi}
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-extrabold text-[#0B192C] mt-1">
                  {vid.title}
                </h3>
              </div>
            </div>

            <div className="px-4 pb-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => toggleActive(vid)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-bold border ${
                  vid.is_active === 1
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-slate-300 bg-slate-50 text-slate-600"
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{vid.is_active === 1 ? "सक्रिय" : "निष्क्रिय"}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(vid.id)}
                className="p-2 rounded border border-red-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
