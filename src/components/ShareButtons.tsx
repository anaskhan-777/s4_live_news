"use client";

import React, { useState } from "react";
import { Share2, Check, Copy, MessageCircle } from "lucide-react";
import { FacebookIcon, XSocialIcon } from "./SocialIcons";

interface ShareButtonsProps {
  title: string;
  url: string;
}

export function ShareButtons({ title, url }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const whatsappHref = `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5 py-3 border-y border-slate-200">
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 mr-1">
        <Share2 className="w-4 h-4 text-[#C8102E]" />
        <span>खबर साझा करें:</span>
      </span>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs font-bold transition-colors"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        <span>WhatsApp</span>
      </a>

      <a
        href={facebookHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1877F2] hover:bg-[#1465cc] text-white text-xs font-bold transition-colors"
      >
        <FacebookIcon className="w-3.5 h-3.5" />
        <span>Facebook</span>
      </a>

      <a
        href={xHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-bold transition-colors"
      >
        <XSocialIcon className="w-3.5 h-3.5" />
        <span>X / Twitter</span>
      </a>

      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-emerald-700">लिंक कॉपी हुआ</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            <span>लिंक कॉपी करें</span>
          </>
        )}
      </button>
    </div>
  );
}
