import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { parseOpeningHours } from "@/lib/compliance";
import type { PharmacyProfile } from "@prisma/client";

interface PublicPageLayoutProps {
  profile: PharmacyProfile;
  children: ReactNode;
}

export function buildFullAddress(profile: PharmacyProfile): string {
  return [
    profile.addressLine1,
    profile.addressLine2,
    profile.locality,
    profile.city,
    profile.district && profile.district !== profile.city
      ? profile.district
      : "",
    profile.state,
    profile.pincode,
  ]
    .filter((p) => Boolean(p && p.trim()))
    .join(", ");
}

export function PublicPageLayout({ profile, children }: PublicPageLayoutProps) {
  const openingHours = parseOpeningHours(profile.openingHoursJson);
  const fullAddress = buildFullAddress(profile);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader
        isDemoMode={profile.isDemoMode}
        pharmacyName={profile.pharmacyName}
        logoUrl={profile.logoUrl}
        phone={profile.phone}
        city={profile.city}
        locality={profile.locality}
        state={profile.state}
        openingHours={openingHours}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        isDemoMode={profile.isDemoMode}
        pharmacyName={profile.pharmacyName}
        address={fullAddress}
        phone={profile.phone}
        whatsappNumber={profile.whatsappNumber}
        email={profile.email}
        drugLicenceNumber={profile.drugLicenceNumber}
        licenceVerified={profile.licenceVerified}
        pharmacistName={profile.pharmacistName}
        pharmacistRegistrationNo={profile.pharmacistRegistrationNo}
        pharmacistVerified={profile.pharmacistVerified}
        lastStockPublishedAt={profile.lastStockPublishedAt}
        complianceDisclaimerText={profile.complianceDisclaimerText}
      />
    </div>
  );
}
