import type { Metadata } from "next";
import Script from "next/script";
import { getSafeLayoutProfile } from "@/lib/pharmacy-service";
import { normalizeSiteUrl } from "@/lib/compliance";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getSafeLayoutProfile();
  const baseUrl = normalizeSiteUrl(
    profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
  );
  const storeName = profile.pharmacyName || "Registered Medical Store";
  const cityPart = [profile.locality, profile.city, profile.state]
    .filter(Boolean)
    .join(", ");

  const title = cityPart ? `${storeName} | Pharmacy in ${cityPart}` : storeName;
  const description =
    profile.tagline ||
    `Official pharmacy portal for ${storeName}${cityPart ? ` in ${cityPart}` : ""}. View drug licence details, registered pharmacist profile, and medicine availability.`;

  return {
    ...(baseUrl ? { metadataBase: new URL(baseUrl) } : {}),
    title: {
      default: title,
      template: `%s | ${storeName}`,
    },
    description,
    openGraph: {
      type: "website",
      title,
      description,
      siteName: storeName,
      locale: "en_IN",
    },
    ...(profile.googleSiteVerification
      ? {
          verification: {
            google: profile.googleSiteVerification,
          },
        }
      : {}),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getSafeLayoutProfile();
  const gaId = profile.googleAnalyticsId?.trim();
  const validGaId = /^G-[A-Z0-9]+$/i.test(gaId) ? gaId : "";

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
        {validGaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${validGaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${validGaId}', { anonymize_ip: true });
              `}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
