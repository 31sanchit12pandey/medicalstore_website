import type { MetadataRoute } from "next";
import { normalizeSiteUrl } from "@/lib/compliance";
import { getOrCreatePharmacyProfile } from "@/lib/pharmacy-service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const profile = await getOrCreatePharmacyProfile();
  const baseUrl =
    normalizeSiteUrl(
      profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
    ) || "https://example.com";

  const lastMod = profile.updatedAt || new Date();

  const routes = [
    { path: "", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/medicines", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/licence", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/about", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: lastMod,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
