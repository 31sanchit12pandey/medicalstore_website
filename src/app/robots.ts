import type { MetadataRoute } from "next";
import { normalizeSiteUrl } from "@/lib/compliance";
import { getSafeLayoutProfile } from "@/lib/pharmacy-service";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const profile = await getSafeLayoutProfile();
  const baseUrl = normalizeSiteUrl(
    profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
  );

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    ...(baseUrl ? { sitemap: `${baseUrl}/sitemap.xml` } : {}),
  };
}
