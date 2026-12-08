import crypto from "node:crypto";
import { getDb } from "./db";
import { updateSiteSettings } from "./queries";
import {
  matchCategorySlugFromText,
  matchDistrictSlugFromText,
} from "./up-data";

export interface ParsedFeedItem {
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  imageUrl: string;
}

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function stripTags(html: string): string {
  return decodeXmlEntities(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tagName: string): string {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)</${tagName}>`, "i");
  const m = block.match(re);
  return m ? m[1].trim() : "";
}

function sanitizeImageUrl(raw: string): string {
  if (!raw) return "";
  let url = decodeXmlEntities(raw).trim();
  // Fix single-slash protocol typos found in some govt RSS feeds (e.g., https:/pib.gov.in/...)
  url = url.replace(/^(https?):\/([^/])/i, "$1://$2");
  if (!/^https?:\/\//i.test(url)) return "";
  return url;
}

function extractImageFromBlock(block: string): string {
  const mediaMatch = block.match(
    /<(?:media:content|media:thumbnail|enclosure)[^>]+url=["']([^"']+)["']/i
  );
  if (mediaMatch) {
    const clean = sanitizeImageUrl(mediaMatch[1]);
    if (clean) return clean;
  }
  const imgMatch = decodeXmlEntities(block).match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch) {
    const clean = sanitizeImageUrl(imgMatch[1]);
    if (clean) return clean;
  }
  return "";
}

async function fetchOgImage(articleUrl: string): Promise<string> {
  if (!articleUrl || articleUrl.includes("news.google.com")) return "";
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(articleUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(timeout);
    if (!res.ok) return "";
    const html = (await res.text()).slice(0, 45000);
    const ogMatch =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
    const url = ogMatch?.[1]?.trim() || "";
    return sanitizeImageUrl(url);
  } catch {
    return "";
  }
}

export function parseRssOrAtom(xml: string, fallbackSourceName: string): ParsedFeedItem[] {
  const items: ParsedFeedItem[] = [];

  // RSS 2.0 <item>
  const rssItems = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
  for (const block of rssItems) {
    const rawTitle = stripTags(extractTag(block, "title"));
    const link = decodeXmlEntities(extractTag(block, "link")).trim();
    const pubDateRaw = stripTags(extractTag(block, "pubDate"));
    const sourceTag = stripTags(extractTag(block, "source"));
    const descRaw = stripTags(extractTag(block, "description"));

    if (!rawTitle || !link) continue;

    // Clean trailing " - Source Name"
    let title = rawTitle;
    let sourceName = sourceTag || fallbackSourceName;
    if (sourceTag && rawTitle.endsWith(` - ${sourceTag}`)) {
      title = rawTitle.slice(0, -(` - ${sourceTag}`).length).trim();
    } else if (!sourceTag && rawTitle.includes(" - ")) {
      const idx = rawTitle.lastIndexOf(" - ");
      const tail = rawTitle.slice(idx + 3).trim();
      if (tail.length >= 2 && tail.length <= 45) {
        sourceName = tail;
        title = rawTitle.slice(0, idx).trim();
      }
    }

    // Never copy full articles; keep short attribution snippet <= 300 chars
    const summary = descRaw
      ? descRaw.replace(title, "").trim().slice(0, 300)
      : "";

    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    items.push({
      title,
      summary,
      sourceName,
      sourceUrl: link,
      publishedAt,
      imageUrl: extractImageFromBlock(block),
    });
  }

  // Atom <entry>
  if (items.length === 0) {
    const atomEntries = xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
    for (const block of atomEntries) {
      const title = stripTags(extractTag(block, "title"));
      const linkMatch = block.match(/<link[^>]+href=["']([^"']+)["']/i);
      const link = linkMatch ? decodeXmlEntities(linkMatch[1]) : "";
      const publishedRaw =
        stripTags(extractTag(block, "published")) ||
        stripTags(extractTag(block, "updated"));
      const summaryRaw =
        stripTags(extractTag(block, "media:description")) ||
        stripTags(extractTag(block, "summary"));

      if (!title || !link) continue;

      const parsedDate = publishedRaw ? new Date(publishedRaw) : new Date();
      const publishedAt = Number.isNaN(parsedDate.getTime())
        ? new Date().toISOString()
        : parsedDate.toISOString();

      items.push({
        title,
        summary: summaryRaw.slice(0, 300),
        sourceName: fallbackSourceName,
        sourceUrl: link,
        publishedAt,
        imageUrl: extractImageFromBlock(block),
      });
    }
  }

  return items;
}

export function computeTitleFingerprint(title: string): string {
  const normalized = title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  return crypto.createHash("sha256").update(normalized).digest("hex").slice(0, 24);
}

const CONFIRMED_SOURCE_KEYWORDS = [
  "pib",
  "press information bureau",
  "dd news",
  "all india radio",
  "newsonair",
  "up govt",
  "uttar pradesh",
  "amar ujala",
  "dainik jagran",
  "hindustan",
  "navbharat times",
  "ndtv",
  "aaj tak",
  "abp",
  "zeenews",
  "zee news",
  "news18",
  "pti",
  "ani",
  "jansatta",
  "patrika",
  "bhaskar",
  "prabhat khabar",
  "the hindu",
  "indian express",
  "times of india",
  "tv9",
  "india tv",
];

function determineVerificationStatus(
  sourceName: string,
  sourceType: string
): "confirmed" | "developing" {
  if (
    sourceType === "govt_portal" ||
    sourceType === "police_release" ||
    sourceType === "verified_publisher"
  ) {
    return "confirmed";
  }
  const lower = sourceName.toLowerCase();
  if (CONFIRMED_SOURCE_KEYWORDS.some((kw) => lower.includes(kw))) {
    return "confirmed";
  }
  return "developing";
}

export interface DiscoveryRunResult {
  fetchedFeeds: number;
  failedFeeds: { name: string; error: string }[];
  discoveredCount: number;
  duplicatesSkipped: number;
  staleSkipped: number;
  syncedAt: string;
}

export async function runUpNewsDiscovery(options?: {
  districtSlug?: string;
  limitPerFeed?: number;
  maxAgeHours?: number;
}): Promise<DiscoveryRunResult> {
  const db = getDb();
  const limitPerFeed = options?.limitPerFeed ?? 12;
  const maxAgeHours = options?.maxAgeHours ?? 48;
  const cutoffMs = Date.now() - maxAgeHours * 3600 * 1000;

  const districtRows = db
    .prepare("SELECT id, slug, name_hi, name_en FROM districts")
    .all() as { id: number; slug: string; name_hi: string; name_en: string }[];
  const districtIdBySlug = Object.fromEntries(districtRows.map((d) => [d.slug, d.id]));

  const catRows = db.prepare("SELECT id, slug FROM categories").all() as {
    id: number;
    slug: string;
  }[];
  const catIdBySlug = Object.fromEntries(catRows.map((c) => [c.slug, c.id]));

  let sources = db
    .prepare("SELECT * FROM discovery_sources WHERE is_active = 1 ORDER BY id ASC")
    .all() as {
    id: number;
    name: string;
    source_type: string;
    feed_url: string;
    default_district_slug: string;
    default_category_slug: string;
  }[];

  if (options?.districtSlug) {
    const targetDist = districtRows.find((d) => d.slug === options.districtSlug);
    if (targetDist) {
      const q = encodeURIComponent(`${targetDist.name_hi} उत्तर प्रदेश समाचार when:2d`);
      sources = [
        {
          id: 0,
          name: `Google News Hindi — ${targetDist.name_hi}`,
          source_type: "district_feed",
          feed_url: `https://news.google.com/rss/search?q=${q}&hl=hi&gl=IN&ceid=IN:hi`,
          default_district_slug: targetDist.slug,
          default_category_slug: "up-samachar",
        },
        ...sources.slice(0, 4),
      ];
    }
  }

  let fetchedFeeds = 0;
  let discoveredCount = 0;
  let duplicatesSkipped = 0;
  let staleSkipped = 0;
  const failedFeeds: { name: string; error: string }[] = [];

  const checkUrlStmt = db.prepare(
    "SELECT id FROM discovered_news WHERE source_url = ? UNION SELECT id FROM articles WHERE source_url = ? LIMIT 1"
  );
  const checkFpStmt = db.prepare(
    "SELECT id FROM discovered_news WHERE title_fingerprint = ? UNION SELECT id FROM articles WHERE title = ? LIMIT 1"
  );
  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO discovered_news (
      title, summary, source_name, source_url, title_fingerprint,
      original_published_at, image_url, district_id, category_id,
      verification_status, approval_status, discovered_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
  `);

  for (const src of sources) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      const res = await fetch(src.feed_url, {
        signal: controller.signal,
        headers: {
          "User-Agent": BROWSER_UA,
          Accept: "application/rss+xml, application/xml, text/xml, */*",
        },
      });
      clearTimeout(timeout);

      if (!res.ok) {
        failedFeeds.push({ name: src.name, error: `HTTP ${res.status}` });
        continue;
      }

      const xml = await res.text();
      fetchedFeeds++;

      if (src.id > 0) {
        db.prepare("UPDATE discovery_sources SET last_fetched_at = ? WHERE id = ?").run(
          new Date().toISOString(),
          src.id
        );
      }

      const parsedItems = parseRssOrAtom(xml, src.name).slice(0, limitPerFeed);
      const nowIso = new Date().toISOString();

      for (const item of parsedItems) {
        const pubTime = new Date(item.publishedAt).getTime();
        if (!Number.isNaN(pubTime) && pubTime < cutoffMs) {
          staleSkipped++;
          continue;
        }

        const dupUrl = checkUrlStmt.get(item.sourceUrl, item.sourceUrl);
        if (dupUrl) {
          duplicatesSkipped++;
          continue;
        }
        const fp = computeTitleFingerprint(item.title);
        const dupFp = checkFpStmt.get(fp, item.title);
        if (dupFp) {
          duplicatesSkipped++;
          continue;
        }

        let imageUrl = item.imageUrl;
        if (!imageUrl && !item.sourceUrl.includes("news.google.com")) {
          imageUrl = await fetchOgImage(item.sourceUrl);
        }

        const combinedText = `${item.title} ${item.summary}`;
        const matchedDistSlug =
          matchDistrictSlugFromText(combinedText) ||
          (src.default_district_slug || null);
        const districtId = matchedDistSlug ? districtIdBySlug[matchedDistSlug] ?? null : null;

        const matchedCatSlug = matchCategorySlugFromText(combinedText);
        const finalCatSlug =
          matchedCatSlug !== "up-samachar"
            ? matchedCatSlug
            : src.default_category_slug || "up-samachar";
        const categoryId = catIdBySlug[finalCatSlug] || catIdBySlug["up-samachar"] || 1;

        const verification = determineVerificationStatus(item.sourceName, src.source_type);

        const insRes = insertStmt.run(
          item.title,
          item.summary,
          item.sourceName,
          item.sourceUrl,
          fp,
          item.publishedAt,
          imageUrl,
          districtId,
          categoryId,
          verification,
          nowIso
        );
        if (Number(insRes.changes) > 0) {
          discoveredCount++;
        } else {
          duplicatesSkipped++;
        }
      }
    } catch (err) {
      failedFeeds.push({
        name: src.name,
        error: err instanceof Error ? err.message : "Fetch error",
      });
    }
  }

  const syncedAt = new Date().toISOString();
  updateSiteSettings({
    last_discovery_sync_at: syncedAt,
    last_discovery_status:
      failedFeeds.length === 0 ? "ok" : fetchedFeeds > 0 ? "partial" : "error",
    last_discovery_fetched_count: String(discoveredCount),
    last_discovery_failed_sources: JSON.stringify(failedFeeds),
  });

  return {
    fetchedFeeds,
    failedFeeds,
    discoveredCount,
    duplicatesSkipped,
    staleSkipped,
    syncedAt,
  };
}
