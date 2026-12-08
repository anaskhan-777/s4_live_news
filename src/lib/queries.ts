import { getDb } from "./db";

function toPlain<T extends object>(row: T): T {
  return { ...row };
}

function toPlainList<T extends object>(rows: unknown[]): T[] {
  return (rows as T[]).map((r) => ({ ...r }));
}

export interface District {
  id: number;
  slug: string;
  name_hi: string;
  name_en: string;
  division_hi: string;
  description_hi: string;
  is_active: number;
  sort_order: number;
}

export interface DistrictWithCount extends District {
  article_count: number;
}

export interface Category {
  id: number;
  slug: string;
  name_hi: string;
  name_en: string;
  description_hi: string;
  sort_order: number;
  show_in_nav: number;
  show_on_home: number;
}

export interface Article {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  content: string;
  featured_image: string;
  image_caption: string;
  category_id: number;
  category_slug: string;
  category_name_hi: string;
  category_name_en: string;
  district_id: number | null;
  district_slug: string | null;
  district_name_hi: string | null;
  district_name_en: string | null;
  author_name: string;
  source_name: string;
  source_url: string;
  original_published_at: string | null;
  verification_status: "confirmed" | "developing";
  status: "draft" | "published" | "scheduled";
  published_at: string | null;
  scheduled_at: string | null;
  is_featured: number;
  is_trending: number;
  youtube_url: string;
  views: number;
  tags: string;
  meta_title: string;
  meta_description: string;
  is_demo: number;
  created_at: string;
  updated_at: string;
}

export interface BreakingNewsItem {
  id: number;
  headline: string;
  article_slug: string;
  district_id: number | null;
  district_name_hi?: string | null;
  is_active: number;
  priority: number;
  is_demo: number;
  created_at: string;
}

export interface VideoItem {
  id: number;
  title: string;
  youtube_url: string;
  youtube_id: string;
  category_label: string;
  description: string;
  district_id: number | null;
  district_name_hi?: string | null;
  source_name: string;
  is_ground_report: number;
  is_active: number;
  is_demo: number;
  published_at: string;
  created_at: string;
}

export interface DiscoverySource {
  id: number;
  name: string;
  source_type: string;
  feed_url: string;
  default_district_slug: string;
  default_category_slug: string;
  is_active: number;
  last_fetched_at: string | null;
  created_at: string;
}

export interface DiscoveredNewsItem {
  id: number;
  title: string;
  summary: string;
  source_name: string;
  source_url: string;
  title_fingerprint: string;
  original_published_at: string | null;
  image_url: string;
  district_id: number | null;
  district_name_hi: string | null;
  district_slug: string | null;
  category_id: number | null;
  category_name_hi: string | null;
  category_slug: string | null;
  verification_status: "confirmed" | "developing";
  approval_status: "pending" | "approved" | "rejected";
  approved_article_id: number | null;
  discovered_at: string;
  reviewed_at: string | null;
  reviewed_by: string;
}

export type SiteSettings = Record<string, string>;

export function publishDueScheduledArticles() {
  const db = getDb();
  const nowIso = new Date().toISOString();
  db.prepare(
    `UPDATE articles
     SET status = 'published',
         published_at = COALESCE(published_at, scheduled_at, ?),
         updated_at = ?
     WHERE status = 'scheduled'
       AND scheduled_at IS NOT NULL
       AND datetime(scheduled_at) <= datetime(?)`
  ).run(nowIso, nowIso, nowIso);
}

export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM site_settings").all() as { key: string; value: string }[];
  const map: SiteSettings = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

export function updateSiteSettings(updates: Record<string, string>) {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(
    `INSERT INTO site_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  );
  for (const [key, value] of Object.entries(updates)) {
    stmt.run(key, value ?? "", now);
  }
}

export function getDistricts(onlyActive = true): District[] {
  const db = getDb();
  const where = onlyActive ? "WHERE is_active = 1" : "";
  return toPlainList<District>(
    db.prepare(`SELECT * FROM districts ${where} ORDER BY sort_order ASC, name_en ASC`).all()
  );
}

export function getDistrictsWithCounts(onlyActive = true): DistrictWithCount[] {
  publishDueScheduledArticles();
  const db = getDb();
  const where = onlyActive ? "WHERE d.is_active = 1" : "";
  return toPlainList<DistrictWithCount>(
    db
      .prepare(
        `SELECT d.*,
                COUNT(CASE WHEN a.status = 'published' THEN 1 END) AS article_count
         FROM districts d
         LEFT JOIN articles a ON a.district_id = d.id
         ${where}
         GROUP BY d.id
         ORDER BY d.sort_order ASC, d.name_en ASC`
      )
      .all()
  );
}

export function getDistrictBySlug(slug: string): District | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM districts WHERE slug = ?")
    .get(slug) as unknown as District | undefined;
  return row ? toPlain(row) : null;
}

export function getCategories(): Category[] {
  const db = getDb();
  return toPlainList<Category>(
    db.prepare("SELECT * FROM categories ORDER BY sort_order ASC, id ASC").all()
  );
}

export function getCategoryBySlug(slug: string): Category | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM categories WHERE slug = ?")
    .get(slug) as unknown as Category | undefined;
  return row ? toPlain(row) : null;
}

const ARTICLE_SELECT = `
  SELECT a.*,
         c.slug AS category_slug,
         c.name_hi AS category_name_hi,
         c.name_en AS category_name_en,
         d.slug AS district_slug,
         d.name_hi AS district_name_hi,
         d.name_en AS district_name_en
  FROM articles a
  JOIN categories c ON a.category_id = c.id
  LEFT JOIN districts d ON a.district_id = d.id
`;

export function getPublishedArticles(options?: {
  limit?: number;
  offset?: number;
  categorySlug?: string;
  categorySlugs?: string[];
  districtSlug?: string;
  search?: string;
  excludeIds?: number[];
}): { articles: Article[]; total: number } {
  publishDueScheduledArticles();
  const db = getDb();
  const where: string[] = ["a.status = 'published'"];
  const params: unknown[] = [];

  if (options?.categorySlug) {
    where.push("c.slug = ?");
    params.push(options.categorySlug);
  }

  if (options?.categorySlugs && options.categorySlugs.length > 0) {
    const placeholders = options.categorySlugs.map(() => "?").join(",");
    where.push(`c.slug IN (${placeholders})`);
    params.push(...options.categorySlugs);
  }

  if (options?.districtSlug) {
    where.push("d.slug = ?");
    params.push(options.districtSlug);
  }

  if (options?.search && options.search.trim()) {
    const q = `%${options.search.trim()}%`;
    where.push(
      "(a.title LIKE ? OR a.subtitle LIKE ? OR a.content LIKE ? OR a.tags LIKE ? OR c.name_hi LIKE ? OR COALESCE(d.name_hi,'') LIKE ? OR COALESCE(d.name_en,'') LIKE ?)"
    );
    params.push(q, q, q, q, q, q, q);
  }

  if (options?.excludeIds && options.excludeIds.length > 0) {
    const placeholders = options.excludeIds.map(() => "?").join(",");
    where.push(`a.id NOT IN (${placeholders})`);
    params.push(...options.excludeIds);
  }

  const whereSql = `WHERE ${where.join(" AND ")}`;

  const countRow = db
    .prepare(
      `SELECT COUNT(*) as total
       FROM articles a
       JOIN categories c ON a.category_id = c.id
       LEFT JOIN districts d ON a.district_id = d.id
       ${whereSql}`
    )
    .get(...params) as { total: number };

  const limit = options?.limit ?? 12;
  const offset = options?.offset ?? 0;

  const articles = toPlainList<Article>(
    db
      .prepare(
        `${ARTICLE_SELECT} ${whereSql} ORDER BY datetime(COALESCE(a.published_at, a.created_at)) DESC, a.id DESC LIMIT ? OFFSET ?`
      )
      .all(...params, limit, offset)
  );

  return { articles, total: countRow.total };
}

export function getHeroData(sideCount = 3): { lead: Article | null; side: Article[] } {
  publishDueScheduledArticles();
  const db = getDb();

  let lead = db
    .prepare(
      `${ARTICLE_SELECT}
       WHERE a.status = 'published' AND a.is_featured = 1
       ORDER BY datetime(COALESCE(a.published_at, a.created_at)) DESC, a.id DESC
       LIMIT 1`
    )
    .get() as unknown as Article | undefined;

  if (!lead) {
    lead = db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published'
         ORDER BY datetime(COALESCE(a.published_at, a.created_at)) DESC, a.id DESC
         LIMIT 1`
      )
      .get() as unknown as Article | undefined;
  }

  if (!lead) {
    return { lead: null, side: [] };
  }

  const side = toPlainList<Article>(
    db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published' AND a.id != ?
         ORDER BY a.is_trending DESC, datetime(COALESCE(a.published_at, a.created_at)) DESC, a.id DESC
         LIMIT ?`
      )
      .all(lead.id, sideCount)
  );

  return { lead: toPlain(lead), side };
}

export function getTrendingArticles(limit = 6): Article[] {
  publishDueScheduledArticles();
  const db = getDb();
  return toPlainList<Article>(
    db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published'
         ORDER BY a.is_trending DESC, a.views DESC, datetime(COALESCE(a.published_at, a.created_at)) DESC
         LIMIT ?`
      )
      .all(limit)
  );
}

export function getMostReadArticles(limit = 5): Article[] {
  publishDueScheduledArticles();
  const db = getDb();
  return toPlainList<Article>(
    db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published'
         ORDER BY a.views DESC, datetime(COALESCE(a.published_at, a.created_at)) DESC
         LIMIT ?`
      )
      .all(limit)
  );
}

export function getTrendingTopics(limit = 10): string[] {
  publishDueScheduledArticles();
  const db = getDb();
  const rows = db
    .prepare("SELECT tags FROM articles WHERE status = 'published' AND tags != '' ORDER BY views DESC LIMIT 15")
    .all() as { tags: string }[];
  const set = new Set<string>();
  for (const row of rows) {
    for (const tag of row.tags.split(",")) {
      const clean = tag.trim();
      if (clean && !set.has(clean)) {
        set.add(clean);
        if (set.size >= limit) return Array.from(set);
      }
    }
  }
  return Array.from(set);
}

export function getArticleBySlug(slug: string, includeUnpublished = false): Article | null {
  publishDueScheduledArticles();
  const db = getDb();
  const statusClause = includeUnpublished ? "" : "AND a.status = 'published'";
  const row = db
    .prepare(`${ARTICLE_SELECT} WHERE a.slug = ? ${statusClause} LIMIT 1`)
    .get(slug) as unknown as Article | undefined;
  return row ? toPlain(row) : null;
}

export function getArticleById(id: number): Article | null {
  publishDueScheduledArticles();
  const db = getDb();
  const row = db
    .prepare(`${ARTICLE_SELECT} WHERE a.id = ? LIMIT 1`)
    .get(id) as unknown as Article | undefined;
  return row ? toPlain(row) : null;
}

export function incrementArticleViews(id: number) {
  const db = getDb();
  db.prepare("UPDATE articles SET views = views + 1 WHERE id = ?").run(id);
}

export function getRelatedArticles(
  categoryId: number,
  excludeId: number,
  districtId: number | null = null,
  limit = 4
): Article[] {
  publishDueScheduledArticles();
  const db = getDb();
  return toPlainList<Article>(
    db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published' AND a.id != ? AND (a.category_id = ? OR (? IS NOT NULL AND a.district_id = ?))
         ORDER BY CASE WHEN a.district_id = ? THEN 0 ELSE 1 END, datetime(COALESCE(a.published_at, a.created_at)) DESC
         LIMIT ?`
      )
      .all(excludeId, categoryId, districtId, districtId, districtId, limit)
  );
}

export function getArticlesByCategoryMap(perCategory = 4): Record<string, Article[]> {
  publishDueScheduledArticles();
  const db = getDb();
  const categories = getCategories();
  const stmt = db.prepare(
    `${ARTICLE_SELECT}
     WHERE a.status = 'published' AND a.category_id = ?
     ORDER BY datetime(COALESCE(a.published_at, a.created_at)) DESC, a.id DESC
     LIMIT ?`
  );
  const result: Record<string, Article[]> = {};
  for (const cat of categories) {
    result[cat.slug] = toPlainList<Article>(stmt.all(cat.id, perCategory));
  }
  return result;
}

export function getDistrictDashboardData(districtId: number) {
  publishDueScheduledArticles();
  const db = getDb();

  const latest = toPlainList<Article>(
    db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published' AND a.district_id = ?
         ORDER BY datetime(COALESCE(a.published_at, a.created_at)) DESC
         LIMIT 12`
      )
      .all(districtId)
  );

  const byCats = (slugs: string[]) => {
    const placeholders = slugs.map(() => "?").join(",");
    return toPlainList<Article>(
      db
        .prepare(
          `${ARTICLE_SELECT}
           WHERE a.status = 'published' AND a.district_id = ? AND c.slug IN (${placeholders})
           ORDER BY datetime(COALESCE(a.published_at, a.created_at)) DESC
           LIMIT 6`
        )
        .all(districtId, ...slugs)
    );
  };

  const localBreaking = toPlainList<BreakingNewsItem>(
    db
      .prepare(
        `SELECT b.*, d.name_hi AS district_name_hi
         FROM breaking_news b
         LEFT JOIN districts d ON b.district_id = d.id
         WHERE b.is_active = 1 AND (b.district_id = ? OR b.district_id IS NULL)
         ORDER BY CASE WHEN b.district_id = ? THEN 0 ELSE 1 END, b.priority DESC, b.id DESC
         LIMIT 10`
      )
      .all(districtId, districtId)
  );

  const videos = toPlainList<VideoItem>(
    db
      .prepare(
        `SELECT v.*, d.name_hi AS district_name_hi
         FROM videos v
         LEFT JOIN districts d ON v.district_id = d.id
         WHERE v.is_active = 1 AND (v.district_id = ? OR v.district_id IS NULL)
         ORDER BY CASE WHEN v.district_id = ? THEN 0 ELSE 1 END, datetime(v.published_at) DESC
         LIMIT 6`
      )
      .all(districtId, districtId)
  );

  return {
    latest,
    crime: byCats(["apradh"]),
    government: byCats(["sarkari-yojanaen", "rajniti"]),
    educationJobs: byCats(["shiksha", "rojgar"]),
    developmentIssues: byCats(["sadak-vikas", "jan-samasyayen", "swasthya", "kisan-krishi"]),
    localBreaking,
    videos,
  };
}

export function getActiveBreakingNews(districtId?: number): BreakingNewsItem[] {
  const db = getDb();
  if (districtId) {
    return toPlainList<BreakingNewsItem>(
      db
        .prepare(
          `SELECT b.*, d.name_hi AS district_name_hi
           FROM breaking_news b
           LEFT JOIN districts d ON b.district_id = d.id
           WHERE b.is_active = 1 AND (b.district_id = ? OR b.district_id IS NULL)
           ORDER BY CASE WHEN b.district_id = ? THEN 0 ELSE 1 END, b.priority DESC, b.id DESC`
        )
        .all(districtId, districtId)
    );
  }
  return toPlainList<BreakingNewsItem>(
    db
      .prepare(
        `SELECT b.*, d.name_hi AS district_name_hi
         FROM breaking_news b
         LEFT JOIN districts d ON b.district_id = d.id
         WHERE b.is_active = 1
         ORDER BY b.priority DESC, b.id DESC`
      )
      .all()
  );
}

export function getActiveVideos(limit = 8): VideoItem[] {
  const db = getDb();
  return toPlainList<VideoItem>(
    db
      .prepare(
        `SELECT v.*, d.name_hi AS district_name_hi
         FROM videos v
         LEFT JOIN districts d ON v.district_id = d.id
         WHERE v.is_active = 1
         ORDER BY datetime(v.published_at) DESC, v.id DESC
         LIMIT ?`
      )
      .all(limit)
  );
}

export function getDemoCounts(): { articles: number; breaking: number; videos: number } {
  const db = getDb();
  const a = db.prepare("SELECT COUNT(*) as c FROM articles WHERE is_demo = 1").get() as { c: number };
  const b = db.prepare("SELECT COUNT(*) as c FROM breaking_news WHERE is_demo = 1").get() as { c: number };
  const v = db.prepare("SELECT COUNT(*) as c FROM videos WHERE is_demo = 1").get() as { c: number };
  return { articles: a.c, breaking: b.c, videos: v.c };
}

export function getAllPublishedArticleSlugs(): {
  slug: string;
  title: string;
  updated_at: string;
  published_at: string | null;
  category_name_hi: string;
  district_name_hi: string | null;
}[] {
  publishDueScheduledArticles();
  const db = getDb();
  return toPlainList(
    db
      .prepare(
        `SELECT a.slug, a.title, a.updated_at, a.published_at,
                c.name_hi AS category_name_hi,
                d.name_hi AS district_name_hi
         FROM articles a
         JOIN categories c ON a.category_id = c.id
         LEFT JOIN districts d ON a.district_id = d.id
         WHERE a.status = 'published'
         ORDER BY datetime(COALESCE(a.published_at, a.created_at)) DESC`
      )
      .all()
  );
}

export function getDiscoverySources(): DiscoverySource[] {
  const db = getDb();
  return toPlainList<DiscoverySource>(
    db.prepare("SELECT * FROM discovery_sources ORDER BY id ASC").all()
  );
}

export function getDiscoveredNews(statusFilter = "pending"): DiscoveredNewsItem[] {
  const db = getDb();
  const where = statusFilter && statusFilter !== "all" ? "WHERE dn.approval_status = ?" : "";
  const params = statusFilter && statusFilter !== "all" ? [statusFilter] : [];
  return toPlainList<DiscoveredNewsItem>(
    db
      .prepare(
        `SELECT dn.*,
                d.name_hi AS district_name_hi, d.slug AS district_slug,
                c.name_hi AS category_name_hi, c.slug AS category_slug
         FROM discovered_news dn
         LEFT JOIN districts d ON dn.district_id = d.id
         LEFT JOIN categories c ON dn.category_id = c.id
         ${where}
         ORDER BY datetime(COALESCE(dn.original_published_at, dn.discovered_at)) DESC, dn.id DESC
         LIMIT 150`
      )
      .all(...params)
  );
}

export function getDiscoveryPendingCount(): number {
  const db = getDb();
  const row = db
    .prepare("SELECT COUNT(*) as c FROM discovered_news WHERE approval_status = 'pending'")
    .get() as { c: number };
  return row.c;
}
