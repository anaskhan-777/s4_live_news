# S4 LIVE INDIA — Hindi Digital News Portal & CMS

**Tagline:** निष्पक्ष, विश्वसनीय और जनहित की आवाज़  
**Brand Slogan:** आपकी खबर, आपकी आवाज़।  
**Instagram:** `@s4liveindia`

## Tech Stack
- **Frontend & SSR:** Next.js 15 (App Router, TypeScript, Tailwind CSS)
- **Database:** SQLite (`node:sqlite` built into Node.js 22+, stored at `data/s4liveindia.db`)
- **Authentication:** PBKDF2 password hashing + HMAC-SHA256 signed HTTP-only session cookies
- **SEO & Analytics:** Dynamic `sitemap.xml`, `robots.txt`, OpenGraph metadata, JSON-LD `NewsArticle` structured data, and configurable Google Analytics 4

## Getting Started
```bash
npm install
npm run dev
```
Open `http://localhost:3000` for the live news portal and `http://localhost:3000/admin` for the Newsroom CMS.

### Initial Admin Login
By default (configurable via `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env.local`):
- **Username:** `admin`
- **Password:** `S4LiveAdmin@2026`

Change the password immediately after logging in via **Admin Dashboard → Site Settings**.
