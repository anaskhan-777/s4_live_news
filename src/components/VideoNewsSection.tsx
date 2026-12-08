"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Play, Video, ExternalLink } from "lucide-react";
import { YoutubeIcon } from "./SocialIcons";
import type { VideoItem } from "@/lib/queries";
import { formatShortDate, getYouTubeThumbnail } from "@/lib/utils";

interface VideoNewsSectionProps {
  videos: VideoItem[];
  youtubeChannelUrl?: string;
}

export function VideoNewsSection({ videos, youtubeChannelUrl }: VideoNewsSectionProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (!videos || videos.length === 0) return null;
  const activeVideo = videos[selectedIdx] || videos[0];

  return (
    <section id="video-news" className="bg-[#0B192C] text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div className="flex items-center gap-3">
            <span className="w-1.5 h-8 bg-[#C8102E] rounded-full" />
            <div>
              <h2 className="text-2xl font-extrabold flex items-center gap-2">
                <Video className="w-6 h-6 text-[#C8102E]" />
                <span>वीडियो न्यूज़ एवं ग्राउंड रिपोर्ट</span>
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Video News &amp; Latest Ground Reporting
              </p>
            </div>
          </div>

          {youtubeChannelUrl ? (
            <a
              href={youtubeChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-xs font-bold transition-colors"
            >
              <YoutubeIcon className="w-4 h-4" />
              <span>YouTube चैनल देखें</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <Link
              href="/admin/videos"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold transition-colors"
            >
              <YoutubeIcon className="w-4 h-4 text-[#C8102E]" />
              <span>एडमिन पैनल से YouTube वीडियो जोड़ें</span>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Video Player */}
          <div className="lg:col-span-7 bg-[#11223a] border border-slate-700/70 rounded-lg overflow-hidden">
            <div className="relative aspect-video bg-black">
              {activeVideo.youtube_id ? (
                <iframe
                  src={`https://www.youtube.com/embed/${activeVideo.youtube_id}?rel=0`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#091424]">
                  <div className="w-16 h-16 rounded-full bg-[#C8102E]/20 border border-[#C8102E] flex items-center justify-center mb-4">
                    <Play className="w-7 h-7 text-[#C8102E] ml-0.5" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-amber-400 text-[#0B192C] text-[11px] font-extrabold mb-2">
                    डेमो वीडियो प्लेसहोल्डर
                  </span>
                  <h3 className="text-lg font-bold text-white max-w-lg">
                    {activeVideo.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-2 max-w-md leading-relaxed">
                    {activeVideo.description ||
                      "एडमिन डैशबोर्ड के वीडियो न्यूज़ सेक्शन में वास्तविक YouTube वीडियो लिंक जोड़ने पर यह एम्बेडेड प्लेयर सीधे वीडियो चलाएगा।"}
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded bg-[#C8102E] text-white text-[11px] font-bold">
                  {activeVideo.category_label}
                </span>
                {activeVideo.is_ground_report === 1 && (
                  <span className="px-2 py-0.5 rounded bg-slate-700 text-slate-200 text-[11px] font-semibold">
                    ग्राउंड रिपोर्ट
                  </span>
                )}
                <span className="text-xs text-slate-400">
                  {formatShortDate(activeVideo.published_at)}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                {activeVideo.title}
              </h3>
              {activeVideo.description && (
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  {activeVideo.description}
                </p>
              )}
            </div>
          </div>

          {/* Playlist Thumbnails */}
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              ताज़ा ग्राउंड रिपोर्टिंग प्लेलिस्ट ({videos.length})
            </div>
            {videos.map((vid, index) => {
              const isSelected = index === selectedIdx;
              const thumb = vid.youtube_id
                ? getYouTubeThumbnail(vid.youtube_id)
                : "/images/demo/default-news.svg";
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setSelectedIdx(index)}
                  className={`w-full text-left flex gap-3.5 p-2.5 rounded-lg border transition-colors ${
                    isSelected
                      ? "bg-[#162b49] border-[#C8102E]"
                      : "bg-[#102036] border-slate-800 hover:border-slate-600"
                  }`}
                >
                  <div className="relative w-32 h-20 rounded overflow-hidden shrink-0 bg-slate-900">
                    <img
                      src={thumb}
                      alt={vid.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <span className="w-8 h-8 rounded-full bg-[#C8102E] text-white flex items-center justify-center shadow">
                        <Play className="w-4 h-4 ml-0.5" />
                      </span>
                    </span>
                  </div>
                  <div className="flex flex-col justify-between min-w-0">
                    <div>
                      <span className="text-[11px] font-bold text-amber-400">
                        {vid.category_label}
                      </span>
                      <h4 className="text-sm font-bold text-white line-clamp-2 leading-snug mt-0.5">
                        {vid.title}
                      </h4>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {formatShortDate(vid.published_at)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
