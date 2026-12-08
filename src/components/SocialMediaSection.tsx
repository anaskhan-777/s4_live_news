import Link from "next/link";
import { Share2, ExternalLink } from "lucide-react";
import { InstagramIcon, YoutubeIcon, FacebookIcon } from "./SocialIcons";
import type { SiteSettings } from "@/lib/queries";

interface SocialMediaSectionProps {
  settings: SiteSettings;
}

export function SocialMediaSection({ settings }: SocialMediaSectionProps) {
  const instaHandle = settings.instagram_handle || "@s4liveindia";
  const instaUrl = settings.instagram_url || "https://www.instagram.com/s4liveindia/";
  const ytUrl = settings.youtube_url || "";
  const fbUrl = settings.facebook_url || "";

  return (
    <section className="py-12 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-7 bg-[#C8102E] rounded-full" />
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B192C] flex items-center gap-2">
                <Share2 className="w-5 h-5 text-[#C8102E]" />
                <span>हमसे जुड़ें (Follow Us)</span>
              </h2>
              <p className="text-xs text-slate-500">
                तेज़ न्यूज़ अपडेट्स, रील्स और ग्राउंड रिपोर्ट्स के लिए आधिकारिक सोशल मीडिया चैनल
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Instagram Card (@s4liveindia) */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-lg bg-[#C8102E]/10 text-[#C8102E] flex items-center justify-center">
                  <InstagramIcon className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-[#0B192C]">
                  Instagram
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#0B192C]">{instaHandle}</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                ब्रेकिंग न्यूज़ कार्ड, शॉर्ट वीडियो बुलेटिन और ताज़ा ग्राउंड अपडेट्स के लिए इंस्टाग्राम पर फॉलो करें।
              </p>
            </div>
            <a
              href={instaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-bold transition-colors"
            >
              <span>Instagram पर फॉलो करें</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* YouTube Channel Card */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-lg bg-red-50 text-[#C8102E] flex items-center justify-center">
                  <YoutubeIcon className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-[#0B192C]">
                  YouTube
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#0B192C]">S4 LIVE INDIA YouTube</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                विस्तृत समाचार विश्लेषण, विशेष इंटरव्यू और लाइव ग्राउंड रिपोर्टिंग देखने के लिए यूट्यूब चैनल से जुड़ें।
              </p>
            </div>
            {ytUrl ? (
              <a
                href={ytUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-md bg-[#0B192C] hover:bg-[#1a3357] text-white text-sm font-bold transition-colors"
              >
                <span>YouTube चैनल सब्सक्राइब करें</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <Link
                href="/admin/settings"
                className="mt-5 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-md border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[#0B192C] text-xs font-bold transition-colors"
              >
                आधिकारिक YouTube लिंक एडमिन से सेट करें
              </Link>
            )}
          </div>

          {/* Facebook Page Card */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-lg bg-blue-50 text-[#1877F2] flex items-center justify-center">
                  <FacebookIcon className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-[#0B192C]">
                  Facebook
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#0B192C]">S4 LIVE INDIA Facebook</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                दैनिक समाचार अपडेट, जनहित चर्चा और लाइव बुलेटिन के लिए हमारे फेसबुक पेज से जुड़ें।
              </p>
            </div>
            {fbUrl ? (
              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-md bg-[#1877F2] hover:bg-[#1465cc] text-white text-sm font-bold transition-colors"
              >
                <span>Facebook पेज लाइक करें</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <Link
                href="/admin/settings"
                className="mt-5 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-md border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[#0B192C] text-xs font-bold transition-colors"
              >
                आधिकारिक Facebook लिंक एडमिन से सेट करें
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
