import { NextResponse } from "next/server";
import { getAllPublishedArticleSlugs } from "@/lib/queries";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const articles = getAllPublishedArticleSlugs().slice(0, 100);

  const urlNodes = articles
    .map((a) => {
      const pubDate = new Date(a.published_at || a.updated_at || Date.now()).toISOString();
      const keywords = [a.category_name_hi, a.district_name_hi, "उत्तर प्रदेश", "S4 LIVE INDIA"]
        .filter(Boolean)
        .join(", ");
      return `  <url>
    <loc>${escapeXml(`${baseUrl}/news/${a.slug}`)}</loc>
    <news:news>
      <news:publication>
        <news:name>S4 LIVE INDIA</news:name>
        <news:language>hi</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
      <news:keywords>${escapeXml(keywords)}</news:keywords>
    </news:news>
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urlNodes}
</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
