import type { Metadata } from "next";
import { ContactSection } from "@/components/public/ContactSection";
import {
  buildFullAddress,
  PublicPageLayout,
} from "@/components/public/PublicPageLayout";
import { getPublicSiteData } from "@/lib/pharmacy-service";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicSiteData();
  return buildPageMetadata({
    profile,
    pageTitle: "Contact Us & Store Location",
    description: `Address, phone number, WhatsApp contact, opening hours, and directions for ${profile.pharmacyName || "our pharmacy"}.`,
    path: "/contact",
  });
}

export default async function ContactPage() {
  const { profile } = await getPublicSiteData();
  const fullAddress = buildFullAddress(profile);

  return (
    <PublicPageLayout profile={profile}>
      <section className="bg-white border-b border-slate-200 py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Contact {profile.pharmacyName || "Us"}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Reach our pharmacy counter directly by phone, WhatsApp, or visit
            using the verified store address and Google Maps link.
          </p>
        </div>
      </section>

      <ContactSection
        pharmacyName={profile.pharmacyName}
        fullAddress={fullAddress}
        phone={profile.phone}
        whatsappNumber={profile.whatsappNumber}
        email={profile.email}
        googleMapsUrl={profile.googleMapsUrl}
        googleMapsEmbedUrl={profile.googleMapsEmbedUrl}
        openingHours={profile.openingHours}
        hoursNote={profile.hoursNote}
        contactVerified={profile.contactVerified}
      />
    </PublicPageLayout>
  );
}
