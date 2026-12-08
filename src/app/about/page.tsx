import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/PolicyPageShell";
import { getSiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "हमारे बारे में (About S4 LIVE INDIA)",
};

export default function AboutPage() {
  const settings = getSiteSettings();
  return (
    <PolicyPageShell titleHi="S4 LIVE INDIA के बारे में" titleEn="About Us" activePath="/about">
      <p>
        {settings.about_summary_hi ||
          "S4 LIVE INDIA एक स्वतंत्र डिजिटल हिंदी न्यूज़ चैनल है जो निष्पक्ष, विश्वसनीय और जनहित से जुड़ी पत्रकारिता के लिए समर्पित है।"}
      </p>
      <h2 className="text-xl font-extrabold text-[#0B192C] pt-2">हमारा उद्देश्य</h2>
      <p>
        &ldquo;निष्पक्ष, विश्वसनीय और जनहित की आवाज़&rdquo; के संकल्प के साथ हम मध्य प्रदेश, राष्ट्रीय, अंतरराष्ट्रीय, राजनीति, अपराध, शिक्षा, व्यापार, खेल, मनोरंजन और स्थानीय मुद्दों की तथ्यपरक रिपोर्टिंग पाठकों तक पहुंचाते हैं।
      </p>
      <h2 className="text-xl font-extrabold text-[#0B192C] pt-2">हमारी प्रतिबद्धता</h2>
      <p>
        S4 LIVE INDIA सटीकता, संतुलित दृष्टिकोण और जमीनी हकीकत को प्राथमिकता देता है। पाठकों तक केवल जाँची हुई और प्रामाणिक सूचना पहुंचाना हमारी मुख्य जिम्मेदारी है।
      </p>
    </PolicyPageShell>
  );
}
