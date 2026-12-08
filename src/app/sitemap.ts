import type { MetadataRoute } from "next";
import { getAllPublishedArticleSlugs, getCategories, getDistricts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/districts",
    "/about",
    "/contact",
    "/editorial-policy",
    "/privacy-policy",
    "/terms",
    "/disclaimer",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/districts" ? "hourly" : "monthly",
    priority: route === "" ? 1.0 : 0.6,
  }));

  const categories = getCategories().map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  const districts = getDistricts(true).map((dist) => ({
    url: `${baseUrl}/district/${dist.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.85,
  }));

  const articles = getAllPublishedArticleSlugs().map((art) => ({
    url: `${baseUrl}/news/${art.slug}`,
    lastModified: new Date(art.updated_at || art.published_at || Date.now()),
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...categories, ...districts, ...articles];
}
