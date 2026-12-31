import type { MetadataRoute } from "next";
import { getSafeLayoutProfile } from "@/lib/pharmacy-service";

export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const profile = await getSafeLayoutProfile();
  const name = profile.pharmacyName || "Registered Medical Store";

  return {
    name,
    short_name: name.slice(0, 24),
    description:
      profile.tagline ||
      "Public pharmacy information, licence disclosure, and medicine availability portal.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#064e3b",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
