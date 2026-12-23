import type { MetadataRoute } from "next";
import { getAllPosts, getAllCategories, getPostsByCategory, SITE_URL } from "@/lib/data";

const RELEASE_DATE = new Date("2026-12-11T01:00:00Z");
const FALLBACK_DATE = new Date("2026-11-04T00:00:00Z");

function parsePostDate(dateStr?: string): Date {
  if (!dateStr) return FALLBACK_DATE;
  const normalized = dateStr.includes("T")
    ? dateStr
    : `${dateStr.replace(" ", "T")}Z`;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? FALLBACK_DATE : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const categories = getAllCategories();

  const latestOverall = posts.reduce<Date>((max, post) => {
    const d = parsePostDate(post.modified || post.date);
    return d > max ? d : max;
  }, RELEASE_DATE);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: latestOverall,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/calculadora-cobertura-wifi/`,
      lastModified: RELEASE_DATE,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/diagnostico-red-wifi/`,
      lastModified: RELEASE_DATE,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/hola-hablamos/`,
      lastModified: RELEASE_DATE,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      lastModified: RELEASE_DATE,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => {
    const catPosts = getPostsByCategory(cat.slug);
    const catLatest = catPosts.reduce<Date>((max, post) => {
      const d = parsePostDate(post.modified || post.date);
      return d > max ? d : max;
    }, FALLBACK_DATE);

    return {
      url: `${SITE_URL}/${cat.slug}/`,
      lastModified: catLatest,
      changeFrequency: "weekly",
      priority: 0.85,
    };
  });

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/${post.category}/${post.slug}/`,
    lastModified: parsePostDate(post.modified || post.date),
    changeFrequency: "monthly",
    priority: post.isTopSeo ? 0.9 : 0.75,
  }));

  return [...staticRoutes, ...categoryRoutes, ...postRoutes];
}
