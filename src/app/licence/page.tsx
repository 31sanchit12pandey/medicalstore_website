import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { LicenceCard } from "@/components/public/LicenceCard";
import { PharmacistCard } from "@/components/public/PharmacistCard";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { StockFreshnessBanner } from "@/components/public/StockFreshnessBanner";
import { getPublicSiteData } from "@/lib/pharmacy-service";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicSiteData();
  return buildPageMetadata({
    profile,
    pageTitle: "Pharmacy Licence & Pharmacist Disclosure",
    description: `Public drug licence and appointed registered pharmacist details for ${profile.pharmacyName || "our pharmacy"}.`,
    path: "/licence",
  });
}

export default async function LicencePage() {
  const { profile, freshness } = await getPublicSiteData();

  return (
    <PublicPageLayout profile={profile}>
      <section className="bg-white border-b border-slate-200 py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Public Regulatory Disclosure</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Pharmacy Licence &amp; Pharmacist Credentials
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl">
            In line with public pharmacy transparency practices in Uttar Pradesh,
            verified drug licence details and registered pharmacist information
            are disclosed below. This portal displays only owner-verified records
            and does not imply government endorsement.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <StockFreshnessBanner
            freshness={freshness}
            updatedByName={profile.lastStockUpdatedByName}
          />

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

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 text-sm text-slate-600">
            <h2 className="text-base font-bold text-slate-900">
              Public Disclosure Notice
            </h2>
            <p>{profile.complianceDisclaimerText}</p>
            <p>
              Looking to verify medicine stock availability?{" "}
              <Link
                href="/medicines"
                className="font-semibold text-emerald-700 hover:underline"
              >
                Search publicly disclosed medicines →
              </Link>
            </p>
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}
