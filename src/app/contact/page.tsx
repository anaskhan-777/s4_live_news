import type { Metadata } from "next";
import { Mail, Phone, MapPin } from "lucide-react";
import { InstagramIcon } from "@/components/SocialIcons";
import { getSiteSettings } from "@/lib/queries";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactForm } from "@/components/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "संपर्क करें (Contact Us)",
  description: "S4 LIVE INDIA संपादकीय डेस्क और समाचार सुझाव के लिए संपर्क करें।",
};

export default function ContactPage() {
  const settings = getSiteSettings();
  const instaUrl = settings.instagram_url || "https://www.instagram.com/s4liveindia/";

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={settings} activePath="/contact" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="border-b-2 border-[#0B192C] pb-4 mb-8">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#C8102E]">
            Contact Desk
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] mt-1">
            S4 LIVE INDIA से संपर्क करें
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            खबरों, जनहित के मुद्दों, सुझाव या संपादकीय संवाद के लिए हमें संदेश भेजें।
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="text-lg font-extrabold text-[#0B192C] mb-4">
              संदेश / न्यूज़ टिप भेजें
            </h2>
            <ContactForm />
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#0B192C]">
                आधिकारिक संपर्क विवरण
              </h2>

              <div className="flex items-start gap-3 text-sm">
                <Mail className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#0B192C]">ईमेल</div>
                  <div className="text-slate-600">
                    {settings.contact_email || "एडमिन डैशबोर्ड > सेटिंग्स से आधिकारिक ईमेल जोड़ें"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Phone className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#0B192C]">संपर्क नंबर</div>
                  <div className="text-slate-600">
                    {settings.contact_phone || "एडमिन डैशबोर्ड > सेटिंग्स से आधिकारिक नंबर जोड़ें"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#0B192C]">कार्यालय पता</div>
                  <div className="text-slate-600">
                    {settings.office_address || "एडमिन डैशबोर्ड > सेटिंग्स से कार्यालय पता जोड़ें"}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <a
                  href={instaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#C8102E] hover:underline"
                >
                  <InstagramIcon className="w-4 h-4" />
                  <span>Instagram: {settings.instagram_handle || "@s4liveindia"}</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
