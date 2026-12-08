import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";
import {
  DEFAULT_DISCOVERY_SOURCES,
  UP_CATEGORIES,
  UP_DISTRICTS,
} from "./up-data";
import initialSnapshot from "./up-initial-articles.json";

function resolveDbPath(): string {
  if (process.env.DATABASE_PATH) return process.env.DATABASE_PATH;
  const localDir = path.join(process.cwd(), "data");
  const localDb = path.join(localDir, "s4liveindia.db");

  if (!process.env.VERCEL) {
    try {
      fs.mkdirSync(localDir, { recursive: true });
      fs.accessSync(localDir, fs.constants.W_OK);
      return localDb;
    } catch {
      // Read-only filesystem fallback to tmpdir
    }
  }

  const tmpDb = path.join(os.tmpdir(), "s4liveindia.db");
  if (!fs.existsSync(tmpDb) && fs.existsSync(localDb)) {
    try {
      fs.copyFileSync(localDb, tmpDb);
    } catch {
      // Ignore copy failure and initialize fresh
    }
  }
  return tmpDb;
}

const DB_PATH = resolveDbPath();

declare global {
  var __s4liveDb: DatabaseSync | undefined;
  var __s4liveDbInitialized: boolean | undefined;
}

function createConnection(): DatabaseSync {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  try {
    db.exec("PRAGMA journal_mode = WAL;");
  } catch {
    // Fallback if WAL unsupported on tmp/virtual FS
  }
  db.exec("PRAGMA foreign_keys = ON;");
  return db;
}

export function getDb(): DatabaseSync {
  if (!globalThis.__s4liveDb) {
    globalThis.__s4liveDb = createConnection();
  }
  if (!globalThis.__s4liveDbInitialized) {
    initializeSchemaAndSeed(globalThis.__s4liveDb);
    globalThis.__s4liveDbInitialized = true;
  }
  return globalThis.__s4liveDb;
}

function ensureColumn(
  db: DatabaseSync,
  tableName: string,
  columnName: string,
  columnDef: string
) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef};`);
  }
}

function initializeSchemaAndSeed(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS districts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name_hi TEXT NOT NULL,
      name_en TEXT NOT NULL,
      division_hi TEXT NOT NULL DEFAULT '',
      description_hi TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name_hi TEXT NOT NULL,
      name_en TEXT NOT NULL,
      description_hi TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      show_in_nav INTEGER NOT NULL DEFAULT 1,
      show_on_home INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL,
      featured_image TEXT NOT NULL DEFAULT '/images/demo/default-news.svg',
      image_caption TEXT NOT NULL DEFAULT '',
      category_id INTEGER NOT NULL,
      district_id INTEGER REFERENCES districts(id) ON DELETE SET NULL,
      author_name TEXT NOT NULL DEFAULT 'S4 Live Desk',
      source_name TEXT NOT NULL DEFAULT '',
      source_url TEXT NOT NULL DEFAULT '',
      original_published_at TEXT,
      verification_status TEXT NOT NULL DEFAULT 'confirmed',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled')),
      published_at TEXT,
      scheduled_at TEXT,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_trending INTEGER NOT NULL DEFAULT 0,
      youtube_url TEXT NOT NULL DEFAULT '',
      views INTEGER NOT NULL DEFAULT 0,
      tags TEXT NOT NULL DEFAULT '',
      meta_title TEXT NOT NULL DEFAULT '',
      meta_description TEXT NOT NULL DEFAULT '',
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS breaking_news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      headline TEXT NOT NULL,
      article_slug TEXT NOT NULL DEFAULT '',
      district_id INTEGER REFERENCES districts(id) ON DELETE SET NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      priority INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      youtube_url TEXT NOT NULL DEFAULT '',
      youtube_id TEXT NOT NULL DEFAULT '',
      category_label TEXT NOT NULL DEFAULT 'ग्राउंड रिपोर्ट',
      description TEXT NOT NULL DEFAULT '',
      district_id INTEGER REFERENCES districts(id) ON DELETE SET NULL,
      source_name TEXT NOT NULL DEFAULT '',
      is_ground_report INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      is_demo INTEGER NOT NULL DEFAULT 0,
      published_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS discovery_sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      source_type TEXT NOT NULL DEFAULT 'news_aggregator',
      feed_url TEXT NOT NULL UNIQUE,
      default_district_slug TEXT NOT NULL DEFAULT '',
      default_category_slug TEXT NOT NULL DEFAULT 'up-samachar',
      is_active INTEGER NOT NULL DEFAULT 1,
      last_fetched_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS discovered_news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      source_name TEXT NOT NULL,
      source_url TEXT NOT NULL UNIQUE,
      title_fingerprint TEXT NOT NULL,
      original_published_at TEXT,
      image_url TEXT NOT NULL DEFAULT '',
      district_id INTEGER REFERENCES districts(id) ON DELETE SET NULL,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      verification_status TEXT NOT NULL DEFAULT 'developing' CHECK (verification_status IN ('confirmed', 'developing')),
      approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
      approved_article_id INTEGER REFERENCES articles(id) ON DELETE SET NULL,
      discovered_at TEXT NOT NULL DEFAULT (datetime('now')),
      reviewed_at TEXT,
      reviewed_by TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS media_files (
      filename TEXT PRIMARY KEY,
      mime_type TEXT NOT NULL,
      data BLOB NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe migrations for existing databases
  ensureColumn(db, "articles", "district_id", "INTEGER REFERENCES districts(id) ON DELETE SET NULL");
  ensureColumn(db, "articles", "source_name", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "articles", "source_url", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "articles", "original_published_at", "TEXT");
  ensureColumn(db, "articles", "verification_status", "TEXT NOT NULL DEFAULT 'confirmed'");
  ensureColumn(db, "breaking_news", "district_id", "INTEGER REFERENCES districts(id) ON DELETE SET NULL");
  ensureColumn(db, "videos", "district_id", "INTEGER REFERENCES districts(id) ON DELETE SET NULL");
  ensureColumn(db, "videos", "source_name", "TEXT NOT NULL DEFAULT ''");

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_articles_status_pub ON articles(status, published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category_id);
    CREATE INDEX IF NOT EXISTS idx_articles_district ON articles(district_id);
    CREATE INDEX IF NOT EXISTS idx_articles_featured ON articles(is_featured, status);
    CREATE INDEX IF NOT EXISTS idx_articles_trending ON articles(is_trending, views DESC);
    CREATE INDEX IF NOT EXISTS idx_discovered_status ON discovered_news(approval_status, discovered_at DESC);
    CREATE INDEX IF NOT EXISTS idx_discovered_fp ON discovered_news(title_fingerprint);
  `);

  seedAdminUser(db);
  seedDistricts(db);
  seedAndMigrateCategories(db);
  seedAndMigrateSettings(db);
  seedDiscoverySources(db);
  cleanupLegacyMpDemoContent(db);
  seedInitialVerifiedSnapshot(db);
}

function seedAdminUser(db: DatabaseSync) {
  const row = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
  if (row.count === 0) {
    const username = process.env.ADMIN_USERNAME || "admin";
    const password = process.env.ADMIN_PASSWORD || "S4LiveAdmin@2026";
    const hash = hashPassword(password);
    db.prepare(
      "INSERT INTO users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)"
    ).run(username, hash, "S4 LIVE INDIA Editor", "admin");
  }
}

function seedDistricts(db: DatabaseSync) {
  const stmt = db.prepare(
    `INSERT OR IGNORE INTO districts (slug, name_hi, name_en, division_hi, description_hi, is_active, sort_order)
     VALUES (?, ?, ?, ?, ?, 1, ?)`
  );
  UP_DISTRICTS.forEach((d, idx) => {
    const desc = `${d.name_hi} (${d.name_en}) जिले की ताज़ा खबरें, अपराध, प्रशासन, शिक्षा, रोजगार और विकास अपडेट।`;
    stmt.run(d.slug, d.name_hi, d.name_en, d.division_hi, desc, idx + 1);
  });
}

function seedAndMigrateCategories(db: DatabaseSync) {
  const upsert = db.prepare(
    `INSERT INTO categories (slug, name_hi, name_en, description_hi, sort_order, show_in_nav, show_on_home)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       name_hi = excluded.name_hi,
       name_en = excluded.name_en,
       description_hi = excluded.description_hi,
       sort_order = excluded.sort_order,
       show_in_nav = excluded.show_in_nav,
       show_on_home = excluded.show_on_home`
  );

  for (const cat of UP_CATEGORIES) {
    upsert.run(
      cat.slug,
      cat.name_hi,
      cat.name_en,
      cat.description_hi,
      cat.sort_order,
      cat.show_in_nav,
      cat.show_on_home
    );
  }

  // Remap legacy categories if an existing DB had them
  const legacyMap: Record<string, string> = {
    "madhya-pradesh": "up-samachar",
    politics: "rajniti",
    national: "up-samachar",
    international: "up-samachar",
    crime: "apradh",
    education: "shiksha",
    business: "vyapar",
    sports: "khel",
    entertainment: "dharmik-sanskritik",
    local: "jan-samasyayen",
  };

  const catIdRows = db.prepare("SELECT id, slug FROM categories").all() as { id: number; slug: string }[];
  const idBySlug = Object.fromEntries(catIdRows.map((c) => [c.slug, c.id]));

  for (const [oldSlug, newSlug] of Object.entries(legacyMap)) {
    const oldId = idBySlug[oldSlug];
    const newId = idBySlug[newSlug];
    if (oldId && newId && oldId !== newId) {
      db.prepare("UPDATE articles SET category_id = ? WHERE category_id = ?").run(newId, oldId);
      db.prepare("UPDATE discovered_news SET category_id = ? WHERE category_id = ?").run(newId, oldId);
      db.prepare("DELETE FROM categories WHERE id = ?").run(oldId);
    }
  }
}

function seedAndMigrateSettings(db: DatabaseSync) {
  const defaults: Record<string, string> = {
    site_name: "S4 LIVE INDIA",
    tagline_hi: "निष्पक्ष, विश्वसनीय और जनहित की आवाज़",
    brand_slogan: "उत्तर प्रदेश की हर बड़ी खबर, हर जिले से।",
    logo_url: "/images/s4-live-logo.jpg",
    instagram_handle: "@s4liveindia",
    instagram_url: "https://www.instagram.com/s4liveindia/",
    youtube_url: "",
    facebook_url: "",
    x_url: "",
    whatsapp_channel_url: "",
    contact_email: "",
    contact_phone: "",
    office_address: "",
    ga_measurement_id: process.env.NEXT_PUBLIC_GA_ID || "",
    show_breaking_ticker: "true",
    show_district_section: "true",
    show_politics_section: "true",
    show_crime_section: "true",
    show_govt_section: "true",
    show_education_jobs_section: "true",
    show_public_issues_section: "true",
    show_video_section: "true",
    show_social_section: "true",
    show_demo_notice: "true",
    hero_trending_count: "3",
    latest_initial_count: "6",
    last_discovery_sync_at: "",
    last_discovery_status: "idle",
    last_discovery_fetched_count: "0",
    last_discovery_failed_sources: "[]",
    about_summary_hi:
      "S4 LIVE INDIA उत्तर प्रदेश के सभी 75 जिलों को समर्पित एक डिजिटल हिंदी न्यूज़ नेटवर्क है। निष्पक्ष, विश्वसनीय और जनहित की आवाज़ के साथ हम राजनीति, अपराध, सरकारी योजनाओं, शिक्षा, रोजगार, कृषि और स्थानीय जनसमस्याओं की तथ्यपरक पत्रकारिता करते हैं।",
  };

  const insertStmt = db.prepare(
    "INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)"
  );
  for (const [key, value] of Object.entries(defaults)) {
    insertStmt.run(key, value);
  }

  // Upgrade existing branding values if still on previous defaults
  db.prepare(
    `UPDATE site_settings SET value = '/images/s4-live-logo.jpg'
     WHERE key = 'logo_url' AND (value = '' OR value = '/images/s4-logo.svg')`
  ).run();
  db.prepare(
    `UPDATE site_settings SET value = 'उत्तर प्रदेश की हर बड़ी खबर, हर जिले से।'
     WHERE key = 'brand_slogan' AND value = 'आपकी खबर, आपकी आवाज़।'`
  ).run();
}

function seedDiscoverySources(db: DatabaseSync) {
  // Remove legacy broken or pre-48h duplicate feeds if present
  db.prepare(
    "DELETE FROM discovery_sources WHERE feed_url = 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3'"
  ).run();
  db.prepare(
    "DELETE FROM discovery_sources WHERE name LIKE 'Google News Hindi — %' AND name NOT LIKE '%(48h)'"
  ).run();
  // Normalize any legacy single-slash image URLs
  db.prepare(
    "UPDATE articles SET featured_image = REPLACE(featured_image, 'https:/pib.gov.in', 'https://pib.gov.in') WHERE featured_image LIKE 'https:/pib.gov.in%'"
  ).run();
  db.prepare(
    "UPDATE discovered_news SET image_url = REPLACE(image_url, 'https:/pib.gov.in', 'https://pib.gov.in') WHERE image_url LIKE 'https:/pib.gov.in%'"
  ).run();

  const stmt = db.prepare(
    `INSERT OR IGNORE INTO discovery_sources (name, source_type, feed_url, default_district_slug, default_category_slug, is_active)
     VALUES (?, ?, ?, ?, ?, 1)`
  );
  for (const src of DEFAULT_DISCOVERY_SOURCES) {
    stmt.run(
      src.name,
      src.source_type,
      src.feed_url,
      src.default_district_slug || "",
      src.default_category_slug || "up-samachar"
    );
  }
}

function cleanupLegacyMpDemoContent(db: DatabaseSync) {
  // Remove old Madhya Pradesh demo records from initial prototype so UP portal has zero off-state/fake demo stories
  db.prepare("DELETE FROM articles WHERE is_demo = 1 AND slug LIKE '%-demo'").run();
  db.prepare("DELETE FROM breaking_news WHERE is_demo = 1 AND headline LIKE '%मध्य प्रदेश%'").run();
}

function seedInitialVerifiedSnapshot(db: DatabaseSync) {
  const countRow = db.prepare("SELECT COUNT(*) as c FROM articles").get() as { c: number };
  if (countRow.c > 0) return;

  const catRows = db.prepare("SELECT id, slug FROM categories").all() as { id: number; slug: string }[];
  const catBySlug = Object.fromEntries(catRows.map((c) => [c.slug, c.id]));

  const distRows = db.prepare("SELECT id, slug FROM districts").all() as { id: number; slug: string }[];
  const distBySlug = Object.fromEntries(distRows.map((d) => [d.slug, d.id]));

  const insertArticle = db.prepare(`
    INSERT OR IGNORE INTO articles (
      slug, title, subtitle, content, featured_image, image_caption,
      category_id, district_id, author_name, source_name, source_url,
      original_published_at, verification_status, status, published_at,
      is_featured, is_trending, tags, meta_title, meta_description,
      is_demo, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?, ?, 0, ?, ?)
  `);

  const nowIso = new Date().toISOString();
  for (const a of initialSnapshot.articles) {
    const catId = catBySlug[a.category_slug] || catBySlug["up-samachar"] || 1;
    const distId = a.district_slug ? distBySlug[a.district_slug] ?? null : null;
    insertArticle.run(
      a.slug,
      a.title,
      a.subtitle || "",
      a.content,
      a.featured_image || "/images/demo/default-news.svg",
      a.image_caption || "",
      catId,
      distId,
      a.author_name || "S4 Live Desk",
      a.source_name || "",
      a.source_url || "",
      a.original_published_at || null,
      a.verification_status || "confirmed",
      a.published_at || nowIso,
      a.is_featured || 0,
      a.is_trending || 0,
      a.tags || "",
      a.meta_title || a.title,
      a.meta_description || a.subtitle || "",
      nowIso,
      nowIso
    );
  }

  const brCount = (db.prepare("SELECT COUNT(*) as c FROM breaking_news").get() as { c: number }).c;
  if (brCount === 0 && Array.isArray(initialSnapshot.breaking)) {
    const insertBreaking = db.prepare(
      "INSERT INTO breaking_news (headline, article_slug, district_id, is_active, priority, is_demo) VALUES (?, ?, ?, 1, ?, 0)"
    );
    for (const b of initialSnapshot.breaking) {
      const distId = b.district_slug ? distBySlug[b.district_slug] ?? null : null;
      insertBreaking.run(b.headline, b.article_slug || "", distId, b.priority || 5);
    }
  }
}
