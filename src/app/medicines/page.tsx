import type { Metadata } from "next";
import { CalendarClock, FileText, Hospital } from "lucide-react";
import { MedicineSearchSection } from "@/components/public/MedicineSearchSection";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { formatIndianDate } from "@/lib/compliance";
import { getPublicSiteData } from "@/lib/pharmacy-service";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicSiteData();
  return buildPageMetadata({
    profile,
    pageTitle: "Medicines & Weekly Stock Disclosure",
    description: `Check publicly disclosed medicine availability and latest stock update date at ${profile.pharmacyName || "our pharmacy"}${profile.city ? ` in ${profile.city}` : ""}.`,
    path: "/medicines",
  });
}

export default async function MedicinesPage() {
  const {
    profile,
    medicines,
    total,
    statusCounts,
    hospitalPricingEnabled,
    freshness,
    disclosures,
  } = await getPublicSiteData();

  return (
    <PublicPageLayout profile={profile}>
      <section className="bg-white border-b border-slate-200 py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
            <CalendarClock className="h-3.5 w-3.5" />
            <span>
              Configurable Disclosure Schedule: Every{" "}
              {profile.stockUpdateFrequencyDays} Days
            </span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Medicines &amp; Public Stock Disclosure
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl">
            Search publicly listed medicines at{" "}
            <strong className="text-slate-900">
              {profile.pharmacyName || "this pharmacy"}
            </strong>
            . Availability statuses reflect the most recent published stock review
            and do not expose batch counts or customer records.
          </p>

          {hospitalPricingEnabled && (
            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-semibold text-emerald-900 mt-2">
              <Hospital className="h-4 w-4 text-emerald-700" />
              <span>
                Hospital-attached pharmacy price disclosure (PTR &amp; PTC) is
                enabled for this store.
              </span>
            </div>
          )}
        </div>
      </section>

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
      />

      {/* Stock Disclosure History */}
      <section className="py-10 sm:py-14 bg-white border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Stock Disclosure History
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Timestamped record of stock availability updates published by the
                pharmacy owner
              </p>
            </div>
          </div>

          {disclosures.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
              No published stock disclosure snapshots recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-sm bg-white">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4 font-semibold">Published At</th>
                    <th className="py-3 px-4 font-semibold">Updated By</th>
                    <th className="py-3 px-4 font-semibold">Total Listed</th>
                    <th className="py-3 px-4 font-semibold">In Stock</th>
                    <th className="py-3 px-4 font-semibold">Limited</th>
                    <th className="py-3 px-4 font-semibold">Unavailable</th>
                    <th className="py-3 px-4 font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {disclosures.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                        {formatIndianDate(log.publishedAt)}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {log.updatedByName}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {log.totalMedicines}
                      </td>
                      <td className="py-3 px-4 text-emerald-700 font-semibold">
                        {log.inStockCount}
                      </td>
                      <td className="py-3 px-4 text-amber-700 font-semibold">
                        {log.limitedCount}
                      </td>
                      <td className="py-3 px-4 text-rose-700 font-semibold">
                        {log.unavailableCount}
                      </td>
                      <td className="py-3 px-4 text-slate-600 text-xs">
                        {log.notes || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </PublicPageLayout>
  );
}
