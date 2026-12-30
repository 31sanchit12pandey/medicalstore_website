import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FileBadge2,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { ContactSection } from "@/components/public/ContactSection";
import { LicenceCard } from "@/components/public/LicenceCard";
import { MedicineSearchSection } from "@/components/public/MedicineSearchSection";
import { PharmacistCard } from "@/components/public/PharmacistCard";
import {
  buildFullAddress,
  PublicPageLayout,
} from "@/components/public/PublicPageLayout";
import {
  formatIndianDate,
  formatTelLink,
  formatWhatsAppLink,
} from "@/lib/compliance";
import { getPublicSiteData } from "@/lib/pharmacy-service";
import { buildPageMetadata, buildPharmacyJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicSiteData();
  const cityPart = [profile.locality, profile.city, profile.state]
    .filter(Boolean)
    .join(", ");
  return buildPageMetadata({
    profile,
    pageTitle: cityPart
      ? `${profile.pharmacyName || "Pharmacy"} — Medical Store in ${cityPart}`
      : profile.pharmacyName || "Neighbourhood Pharmacy",
    description:
      profile.heroSubheadline ||
      "View official pharmacy licence details, registered pharmacist profile, opening hours, and medicine availability.",
    path: "/",
  });
}

export default async function HomePage() {
  const {
    profile,
    medicines,
    total,
    statusCounts,
    hospitalPricingEnabled,
    freshness,
  } = await getPublicSiteData();

  const fullAddress = buildFullAddress(profile);
  const telHref = formatTelLink(profile.phone);
  const waHref = formatWhatsAppLink(
    profile.whatsappNumber,
    `Hello ${profile.pharmacyName || "Pharmacy Team"}, I would like to confirm medicine availability.`
  );
  const jsonLd = buildPharmacyJsonLd(profile);

  return (
    <PublicPageLayout profile={profile}>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-semibold text-emerald-900">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>
                  {profile.licenceVerified
                    ? `Licensed Pharmacy • ${profile.city || "Uttar Pradesh"}`
                    : `Public Pharmacy Information Portal • ${profile.state || "Uttar Pradesh"}`}
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-bold uppercase tracking-wider text-emerald-700">
                  {profile.pharmacyName || "Registered Medical Store"}
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                  {profile.heroHeadline || "Your Trusted Neighbourhood Pharmacy"}
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                  {profile.heroSubheadline ||
                    "Find pharmacy information, check medicine availability and connect with our pharmacy team."}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-sm">
                <div className="flex items-start gap-2.5 text-slate-700">
                  <MapPin className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span className="font-medium">
                    {fullAddress || "Store address pending configuration"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-emerald-700" />
                    <span>
                      Today:{" "}
                      {profile.openingHours[0]?.isClosed
                        ? "See opening schedule"
                        : `${profile.openingHours[0]?.open || "09:00"} – ${profile.openingHours[0]?.close || "21:00"}`}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarCheck className="h-3.5 w-3.5 text-emerald-700" />
                    <span>
                      Stock updated:{" "}
                      {formatIndianDate(profile.lastStockPublishedAt)}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {telHref && (
                  <a
                    href={telHref}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-emerald-800 transition-colors"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call Now</span>
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-700" />
                    <span>WhatsApp</span>
                  </a>
                )}
                <a
                  href="#medicines"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
                >
                  <Search className="h-4 w-4 text-emerald-700" />
                  <span>Explore Medicines</span>
                </a>
              </div>
            </div>

            {/* Right: Verified Trust Summary Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-emerald-900/10 bg-emerald-950 text-white p-6 sm:p-7 shadow-md space-y-5">
                <div className="flex items-center justify-between gap-2 border-b border-emerald-800/80 pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">
                      Transparency &amp; Disclosure
                    </p>
                    <h2 className="text-lg font-bold text-white mt-0.5">
                      Pharmacy Verification Summary
                    </h2>
                  </div>
                  <ShieldCheck className="h-7 w-7 text-emerald-400 shrink-0" />
                </div>

                <div className="space-y-3.5 text-sm">
                  <div className="rounded-xl bg-emerald-900/60 border border-emerald-800 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                        Drug Licence
                      </span>
                      <FileBadge2 className="h-4 w-4 text-emerald-400" />
                    </div>
                    <p className="mt-1 font-semibold text-white">
                      {profile.licenceVerified && profile.drugLicenceNumber
                        ? profile.drugLicenceNumber
                        : "Pending verification"}
                    </p>
                    {profile.licenceVerified && profile.licenceCategory && (
                      <p className="text-xs text-emerald-200/85 mt-0.5">
                        {profile.licenceCategory}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl bg-emerald-900/60 border border-emerald-800 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                        Appointed Registered Pharmacist
                      </span>
                      <UserCheck className="h-4 w-4 text-emerald-400" />
                    </div>
                    <p className="mt-1 font-semibold text-white">
                      {profile.pharmacistVerified && profile.pharmacistName
                        ? profile.pharmacistName
                        : "Pending verification"}
                    </p>
                    {profile.pharmacistVerified &&
                      profile.pharmacistRegistrationNo && (
                        <p className="text-xs text-emerald-200/85 mt-0.5">
                          Reg. No: {profile.pharmacistRegistrationNo}
                        </p>
                      )}
                  </div>

                  <div className="rounded-xl bg-emerald-900/60 border border-emerald-800 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                        Stock Disclosure Status
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          freshness.isOverdue
                            ? "bg-amber-400 text-amber-950"
                            : "bg-emerald-400 text-emerald-950"
                        }`}
                      >
                        {freshness.isOverdue ? "Update Overdue" : "Current"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-emerald-100">
                      Last updated:{" "}
                      {formatIndianDate(profile.lastStockPublishedAt)}
                    </p>
                  </div>
                </div>

                <Link
                  href="/licence"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 hover:bg-emerald-400 transition-colors"
                >
                  <span>View Full Regulatory Disclosures</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Medicine Search & Availability */}
      <MedicineSearchSection
        initialMedicines={medicines}
        initialTotal={total}
        initialCounts={statusCounts}
        hospitalPricingEnabled={hospitalPricingEnabled}
        freshness={freshness}
        lastStockUpdatedByName={profile.lastStockUpdatedByName}
        regulatoryNoticeText={profile.regulatoryNoticeText}
        phone={profile.phone}
        whatsappNumber={profile.whatsappNumber}
        pharmacyName={profile.pharmacyName}
        isDemoMode={profile.isDemoMode}
        compactHomeMode
      />

      {/* Licence & Registered Pharmacist Section */}
      <section
        id="pharmacist"
        className="py-12 sm:py-16 bg-white border-y border-slate-200"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
              Verified Credentials
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Pharmacy Licence &amp; Registered Pharmacist
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Customers can inspect our pharmacy drug licence information and the
              appointed registered pharmacist supervising medicine dispensing.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <LicenceCard
              isDemoMode={profile.isDemoMode}
              pharmacyName={profile.pharmacyName}
              drugLicenceNumber={profile.drugLicenceNumber}
              licenceHolderName={profile.licenceHolderName}
              licensedPremisesAddress={profile.licensedPremisesAddress}
              licenceCategory={profile.licenceCategory}
              licenceValidFrom={profile.licenceValidFrom}
              licenceValidUntil={profile.licenceValidUntil}
              licenceVerified={profile.licenceVerified}
              licenceValidityVerified={profile.licenceValidityVerified}
            />
            <PharmacistCard
              isDemoMode={profile.isDemoMode}
              pharmacistName={profile.pharmacistName}
              pharmacistRegistrationNo={profile.pharmacistRegistrationNo}
              pharmacistQualification={profile.pharmacistQualification}
              pharmacistQualificationVerified={
                profile.pharmacistQualificationVerified
              }
              pharmacistDesignation={profile.pharmacistDesignation}
              pharmacistPhotoUrl={profile.pharmacistPhotoUrl}
              pharmacistVerified={profile.pharmacistVerified}
            />
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              {profile.storePhotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.storePhotoUrl}
                  alt={`${profile.pharmacyName || "Pharmacy"} storefront`}
                  className="w-full rounded-2xl border border-slate-200 bg-white object-cover aspect-[16/10] shadow-xs"
                />
              ) : (
                <div className="w-full rounded-2xl border border-dashed border-slate-300 bg-white aspect-[16/10] flex flex-col items-center justify-center p-6 text-center text-sm text-slate-500">
                  <Building2 className="h-10 w-10 text-slate-400 mb-2" />
                  <p>Store photograph not uploaded yet.</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
                  About Our Pharmacy
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {profile.pharmacyName || "About Us"}
                </h2>
                {profile.establishedYearVerified && profile.establishedYear && (
                  <p className="text-sm font-semibold text-emerald-700">
                    Serving the community since {profile.establishedYear}
                  </p>
                )}
              </div>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                {profile.aboutSummary ||
                  "Pharmacy introduction is being updated by the store owner."}
              </p>

              {profile.services.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {profile.services.map((service) => (
                    <div
                      key={service}
                      className="flex items-start gap-2 rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{service}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-1">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  <span>Read more &amp; view store hours</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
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
