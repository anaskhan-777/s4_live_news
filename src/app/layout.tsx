import type { Metadata } from "next";
import { Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { getSiteSettings } from "@/lib/queries";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-devanagari",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "S4 LIVE INDIA | उत्तर प्रदेश की हर बड़ी खबर, हर जिले से",
    template: "%s | S4 LIVE INDIA",
  },
  description:
    "S4 LIVE INDIA — निष्पक्ष, विश्वसनीय और जनहित की आवाज़। उत्तर प्रदेश के सभी 75 जिलों की ताज़ा खबरें, राजनीति, अपराध, सरकारी योजनाएं, शिक्षा, रोजगार और स्थानीय जनसमस्याएं।",
  keywords: [
    "S4 LIVE INDIA",
    "Uttar Pradesh News",
    "UP Hindi News",
    "UP 75 Districts News",
    "उत्तर प्रदेश समाचार",
    "हिंदी न्यूज़",
    "लखनऊ न्यूज़",
    "वाराणसी न्यूज़",
    "प्रयागराज न्यूज़",
  ],
  icons: {
    icon: "/images/s4-live-logo.jpg",
    shortcut: "/images/s4-live-logo.jpg",
    apple: "/images/s4-live-logo.jpg",
  },
  openGraph: {
    type: "website",
    locale: "hi_IN",
    siteName: "S4 LIVE INDIA",
    title: "S4 LIVE INDIA | उत्तर प्रदेश की हर बड़ी खबर, हर जिले से",
    description:
      "निष्पक्ष, विश्वसनीय और जनहित की आवाज़ — उत्तर प्रदेश के सभी 75 जिलों की ताज़ा हिंदी खबरें।",
    images: [{ url: "/images/s4-live-logo.jpg", alt: "S4 LIVE INDIA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "S4 LIVE INDIA | उत्तर प्रदेश समाचार",
    description: "निष्पक्ष, विश्वसनीय और जनहित की आवाज़",
    images: ["/images/s4-live-logo.jpg"],
  },
  alternates: {
    canonical: "/",
  },
};

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSiteSettings();
  const gaId = settings.ga_measurement_id || process.env.NEXT_PUBLIC_GA_ID || "";

  return (
    <html lang="hi" className={`${plusJakarta.variable} ${notoDevanagari.variable}`}>
      <body className="min-h-screen bg-white text-[#0B192C] antialiased selection:bg-[#C8102E] selection:text-white">
        {gaId && /^G-[A-Z0-9]+$/i.test(gaId) ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="s4-ga-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        ) : null}
        {children}
      </body>
    </html>
  );
}
