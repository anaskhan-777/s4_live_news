import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { InstagramIcon, YoutubeIcon, FacebookIcon } from "./SocialIcons";
import type { SiteSettings } from "@/lib/queries";
import { BrandLogo } from "./BrandLogo";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const year = new Date().getFullYear();
  const instaUrl = settings.instagram_url || "https://www.instagram.com/s4liveindia/";
  const ytUrl = settings.youtube_url || "";
  const fbUrl = settings.facebook_url || "";

  return (
    <footer className="bg-[#0B192C] text-slate-300 border-t-4 border-[#C8102E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About S4 LIVE INDIA */}
          <div>
            <BrandLogo
              logoUrl={settings.logo_url}
              siteName={settings.site_name}
              tagline={settings.tagline_hi}
              inverted
            />
            <p className="mt-4 text-sm text-slate-300 leading-relaxed">
              {settings.about_summary_hi ||
                "S4 LIVE INDIA उत्तर प्रदेश के सभी 75 जिलों को समर्पित एक डिजिटल हिंदी न्यूज़ चैनल है।"}
            </p>
            <p className="mt-3 text-xs font-bold text-amber-400">
              {settings.brand_slogan || "उत्तर प्रदेश की हर बड़ी खबर, हर जिले से।"}
            </p>
          </div>

          {/* Categories & Districts */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-4 border-b border-slate-700 pb-2">
              उत्तर प्रदेश समाचार श्रेणियाँ
            </h3>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              <li><Link href="/districts" className="text-amber-300 font-bold hover:text-white transition-colors">सभी 75 जिले</Link></li>
              <li><Link href="/category/rajniti" className="hover:text-white transition-colors">राजनीति</Link></li>
              <li><Link href="/category/apradh" className="hover:text-white transition-colors">अपराध</Link></li>
              <li><Link href="/category/sarkari-yojanaen" className="hover:text-white transition-colors">सरकारी योजनाएं</Link></li>
              <li><Link href="/category/shiksha" className="hover:text-white transition-colors">शिक्षा</Link></li>
              <li><Link href="/category/rojgar" className="hover:text-white transition-colors">रोजगार</Link></li>
              <li><Link href="/category/swasthya" className="hover:text-white transition-colors">स्वास्थ्य</Link></li>
              <li><Link href="/category/kisan-krishi" className="hover:text-white transition-colors">किसान और कृषि</Link></li>
              <li><Link href="/category/sadak-vikas" className="hover:text-white transition-colors">सड़क और विकास</Link></li>
              <li><Link href="/category/jan-samasyayen" className="hover:text-white transition-colors">जनसमस्याएं</Link></li>
            </ul>
          </div>

          {/* Policies & Info */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-4 border-b border-slate-700 pb-2">
              नीतियाँ एवं जानकारी
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-white transition-colors">हमारे बारे में (About Us)</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">संपर्क करें (Contact Us)</Link></li>
              <li><Link href="/editorial-policy" className="hover:text-white transition-colors">संपादकीय नीति (Editorial Policy)</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">गोपनीयता नीति (Privacy Policy)</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">नियम एवं शर्तें (Terms &amp; Conditions)</Link></li>
              <li><Link href="/disclaimer" className="hover:text-white transition-colors">अस्वीकरण (Disclaimer)</Link></li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-4 border-b border-slate-700 pb-2">
              संपर्क एवं सोशल मीडिया
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
                <span>{settings.contact_email || "एडमिन सेटिंग्स से आधिकारिक ईमेल जोड़ें"}</span>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
                <span>{settings.contact_phone || "एडमिन सेटिंग्स से संपर्क नंबर जोड़ें"}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
                <span>{settings.office_address || "एडमिन सेटिंग्स से कार्यालय पता जोड़ें"}</span>
              </li>
            </ul>

            <div className="mt-5 flex items-center gap-2.5">
              <a
                href={instaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#C8102E] hover:bg-[#a50c25] text-white text-xs font-bold transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>{settings.instagram_handle || "@s4liveindia"}</span>
              </a>
              {ytUrl && (
                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                  aria-label="YouTube"
                >
                  <YoutubeIcon className="w-4 h-4" />
                </a>
              )}
              {fbUrl && (
                <a
                  href={fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                  aria-label="Facebook"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {year} S4 LIVE INDIA. उत्तर प्रदेश डिजिटल न्यूज़ नेटवर्क। सर्वाधिकार सुरक्षित।
          </p>
          <div className="flex items-center gap-4">
            <Link href="/sitemap.xml" className="hover:text-white">Sitemap</Link>
            <Link href="/news-sitemap.xml" className="hover:text-white">News Sitemap</Link>
            <Link href="/robots.txt" className="hover:text-white">Robots</Link>
            <Link href="/admin" className="hover:text-white">CMS Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
