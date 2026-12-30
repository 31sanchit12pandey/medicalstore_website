import type { Metadata } from "next";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { getPublicSiteData } from "@/lib/pharmacy-service";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicSiteData();
  return buildPageMetadata({
    profile,
    pageTitle: "Terms & Conditions",
    description: `Terms of use and medicine availability disclaimer for ${profile.pharmacyName || "our pharmacy"}.`,
    path: "/terms",
  });
}

export default async function TermsPage() {
  const { profile } = await getPublicSiteData();

  return (
    <PublicPageLayout profile={profile}>
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Terms &amp; Conditions
            </h1>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                1. Medicine Availability Disclaimer
              </h2>
              <p>
                {profile.regulatoryNoticeText} Stock status indicators (In Stock,
                Limited Availability, Currently Unavailable) reflect the latest
                published review and do not guarantee real-time counter stock at
                the moment you visit.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                2. No Medical Advice or Online Prescribing
              </h2>
              <p>{profile.complianceDisclaimerText}</p>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                3. Prescription Medicines
              </h2>
              <p>
                Dispensing of prescription-only medicines at the pharmacy counter
                requires a valid prescription from a registered medical
                practitioner, in accordance with applicable Indian pharmacy and
                drugs regulations.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}
