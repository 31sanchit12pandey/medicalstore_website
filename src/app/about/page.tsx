import type { Metadata } from "next";
import { Building2, CheckCircle2, Clock } from "lucide-react";
import { PharmacistCard } from "@/components/public/PharmacistCard";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { getPublicSiteData } from "@/lib/pharmacy-service";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicSiteData();
  return buildPageMetadata({
    profile,
    pageTitle: "About Us",
    description: `Learn about ${profile.pharmacyName || "our pharmacy"}, store services, operating hours, and registered pharmacist team.`,
    path: "/about",
  });
}

export default async function AboutPage() {
  const { profile } = await getPublicSiteData();

  return (
    <PublicPageLayout profile={profile}>
      <section className="bg-white border-b border-slate-200 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3 max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
              About Our Medical Store
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {profile.pharmacyName || "About Us"}
            </h1>
            {profile.establishedYearVerified && profile.establishedYear && (
              <p className="text-sm font-semibold text-emerald-700">
                Established {profile.establishedYear} (Verified)
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              {profile.storePhotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.storePhotoUrl}
                  alt={`${profile.pharmacyName || "Pharmacy"} storefront`}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 object-cover aspect-[16/10] shadow-xs"
                />
              ) : (
                <div className="w-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 aspect-[16/10] flex flex-col items-center justify-center p-6 text-center text-sm text-slate-500">
                  <Building2 className="h-10 w-10 text-slate-400 mb-2" />
                  <p>Store photograph not uploaded yet.</p>
                </div>
              )}

              {/* Operating Hours */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Clock className="h-4 w-4 text-emerald-700" />
                  <h2>Operating Hours</h2>
                </div>
                <div className="space-y-2 text-sm">
                  {profile.openingHours.map((item) => (
                    <div
                      key={item.day}
                      className="flex items-center justify-between border-b border-slate-200/70 pb-1.5"
                    >
                      <span className="font-medium text-slate-700">{item.day}</span>
                      <span
                        className={
                          item.isClosed
                            ? "text-rose-700 font-semibold"
                            : "text-slate-900 font-semibold"
                        }
                      >
                        {item.isClosed ? "Closed" : `${item.open} – ${item.close}`}
                      </span>
                    </div>
                  ))}
                </div>
                {profile.hoursNote && (
                  <p className="text-xs text-slate-600">{profile.hoursNote}</p>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-4">
                <h2 className="text-xl font-bold text-slate-900">
                  Pharmacy Introduction
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                  {profile.aboutSummary ||
                    "Pharmacy introduction will be added by the store owner."}
                </p>

                {profile.services.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <h3 className="text-base font-bold text-slate-900">
                      Pharmacy Services
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {profile.services.map((service) => (
                        <div
                          key={service}
                          className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700"
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{service}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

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
        </div>
      </section>
    </PublicPageLayout>
  );
}
