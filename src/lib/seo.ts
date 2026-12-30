import type { Metadata } from "next";
import type { PharmacyProfile } from "@prisma/client";
import { normalizeSiteUrl, parseOpeningHours } from "./compliance";

export function buildPageMetadata(options: {
  profile: PharmacyProfile;
  pageTitle: string;
  description: string;
  path: string;
}): Metadata {
  const baseUrl = normalizeSiteUrl(
    options.profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
  );
  const storeName = options.profile.pharmacyName || "Registered Medical Store";
  const canonical = baseUrl ? `${baseUrl}${options.path}` : undefined;

  return {
    title: options.pageTitle,
    description: options.description,
    ...(canonical
      ? {
          alternates: {
            canonical,
          },
        }
      : {}),
    openGraph: {
      title: `${options.pageTitle} | ${storeName}`,
      description: options.description,
      type: "website",
      locale: "en_IN",
      ...(canonical ? { url: canonical } : {}),
    },
  };
}

export function buildPharmacyJsonLd(profile: PharmacyProfile): Record<string, unknown> | null {
  if (profile.isDemoMode || !profile.pharmacyName || !profile.addressLine1 || !profile.city) {
    // Only emit Pharmacy LocalBusiness JSON-LD with verified real pharmacy data
    return null;
  }

  const baseUrl = normalizeSiteUrl(
    profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
  );
  const hours = parseOpeningHours(profile.openingHoursJson);

  const openingHoursSpecification = hours
    .filter((h) => !h.isClosed && h.open && h.close)
    .map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.day,
      opens: h.open,
      closes: h.close,
    }));

  return {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: profile.pharmacyName,
    ...(baseUrl ? { url: baseUrl } : {}),
    ...(profile.phone ? { telephone: profile.phone } : {}),
    ...(profile.email ? { email: profile.email } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: [profile.addressLine1, profile.addressLine2]
        .filter(Boolean)
        .join(", "),
      addressLocality: profile.city,
      addressRegion: profile.state || "Uttar Pradesh",
      postalCode: profile.pincode,
      addressCountry: "IN",
    },
    ...(openingHoursSpecification.length > 0
      ? { openingHoursSpecification }
      : {}),
    ...(profile.googleMapsUrl ? { hasMap: profile.googleMapsUrl } : {}),
  };
}
