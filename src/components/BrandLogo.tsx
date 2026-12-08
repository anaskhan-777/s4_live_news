import Link from "next/link";

interface BrandLogoProps {
  logoUrl?: string;
  siteName?: string;
  tagline?: string;
  inverted?: boolean;
  compact?: boolean;
}

export function BrandLogo({
  logoUrl = "/images/s4-live-logo.jpg",
  siteName = "S4 LIVE INDIA",
  tagline = "निष्पक्ष, विश्वसनीय और जनहित की आवाज़",
  inverted = false,
  compact = false,
}: BrandLogoProps) {
  const effectiveLogo = logoUrl || "/images/s4-live-logo.jpg";

  return (
    <Link href="/" className="inline-flex items-center gap-3 group focus:outline-none">
      <img
        src={effectiveLogo}
        alt={siteName}
        className={
          compact
            ? "h-10 w-10 object-cover rounded-full border-2 border-[#C8102E] shadow-xs bg-white shrink-0"
            : "h-12 w-12 sm:h-13 sm:w-13 object-cover rounded-full border-2 border-[#C8102E] shadow-sm bg-white shrink-0"
        }
      />

      <div className="flex flex-col">
        <span
          className={`font-extrabold tracking-tight leading-none ${
            compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
          } ${inverted ? "text-white" : "text-[#0B192C]"}`}
        >
          S4 LIVE <span className="text-[#C8102E]">INDIA</span>
        </span>
        {!compact && (
          <span
            className={`text-[11px] sm:text-xs font-semibold mt-1 leading-tight ${
              inverted ? "text-slate-300" : "text-slate-600"
            }`}
          >
            {tagline}
          </span>
        )}
      </div>
    </Link>
  );
}
