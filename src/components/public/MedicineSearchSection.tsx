"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Info,
  Loader2,
  Phone,
  Search,
  XCircle,
} from "lucide-react";
import type { AvailabilityStatus } from "@prisma/client";
import type { SerializedMedicine } from "@/lib/pharmacy-service";
import { formatIndianDateOnly, formatTelLink, formatWhatsAppLink, type StockFreshnessResult } from "@/lib/compliance";
import { StockFreshnessBanner } from "./StockFreshnessBanner";

interface MedicineSearchSectionProps {
  initialMedicines: SerializedMedicine[];
  initialTotal: number;
  initialCounts: {
    totalPublic: number;
    inStock: number;
    limited: number;
    unavailable: number;
  };
  hospitalPricingEnabled: boolean;
  freshness: StockFreshnessResult;
  lastStockUpdatedByName?: string;
  regulatoryNoticeText: string;
  phone: string;
  whatsappNumber: string;
  pharmacyName: string;
  isDemoMode: boolean;
  compactHomeMode?: boolean;
}

const STATUS_META: Record<
  AvailabilityStatus,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  IN_STOCK: {
    label: "In Stock",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    icon: CheckCircle2,
  },
  LIMITED_AVAILABILITY: {
    label: "Limited Availability",
    className: "bg-amber-50 text-amber-800 border-amber-200",
    icon: Clock3,
  },
  CURRENTLY_UNAVAILABLE: {
    label: "Currently Unavailable",
    className: "bg-rose-50 text-rose-800 border-rose-200",
    icon: XCircle,
  },
};

export function MedicineSearchSection({
  initialMedicines,
  initialTotal,
  initialCounts,
  hospitalPricingEnabled,
  freshness,
  lastStockUpdatedByName,
  regulatoryNoticeText,
  phone,
  whatsappNumber,
  pharmacyName,
  isDemoMode,
  compactHomeMode = false,
}: MedicineSearchSectionProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<AvailabilityStatus | "ALL">("ALL");
  const [medicines, setMedicines] = useState<SerializedMedicine[]>(initialMedicines);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (!hasSearched && query === "" && statusFilter === "ALL") {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (statusFilter !== "ALL") params.set("status", statusFilter);
        params.set("limit", compactHomeMode ? "24" : "100");

        const res = await fetch(`/api/public/medicines?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error("Could not fetch medicine availability.");
        }
        const data = await res.json();
        setMedicines(data.medicines || []);
        setTotal(data.total ?? 0);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg("Unable to search medicines right now. Please call the pharmacy.");
        }
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, statusFilter, hasSearched, compactHomeMode]);

  const displayedMedicines =
    compactHomeMode && !query && statusFilter === "ALL"
      ? medicines.slice(0, 8)
      : medicines;

  const telHref = formatTelLink(phone);
  const waHref = formatWhatsAppLink(
    whatsappNumber,
    `Hello ${pharmacyName || "Pharmacy"}, I want to confirm availability for ${query ? `"${query}"` : "a medicine"}.`
  );

  return (
    <section id="medicines" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
              Public Medicine Availability
              {isDemoMode ? " • Sample Data" : ""}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Check Medicine Availability
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Search by medicine name, brand name, generic composition, or
              manufacturer. Exact batch quantities and private records are never
              exposed.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-slate-700">
              Total Listed: {initialCounts.totalPublic}
            </span>
            <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-emerald-800">
              In Stock: {initialCounts.inStock}
            </span>
            <span className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-amber-800">
              Limited: {initialCounts.limited}
            </span>
            <span className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-800">
              Unavailable: {initialCounts.unavailable}
            </span>
          </div>
        </div>

        <StockFreshnessBanner
          freshness={freshness}
          updatedByName={lastStockUpdatedByName}
        />

        {/* Mandatory Availability Notice */}
        <div
          id="disclaimer"
          className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-start gap-2.5 text-sm text-slate-700">
            <Info className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900">
                {regulatoryNoticeText}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                This website does not recommend medicines, suggest substitutions,
                or provide prescription advice. Always consult a qualified doctor.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {telHref && (
              <a
                href={telHref}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Confirm by Call</span>
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
              >
                <span>Ask on WhatsApp</span>
              </a>
            )}
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setHasSearched(true);
                  setQuery(e.target.value);
                }}
                placeholder="Search medicine name, brand, generic salt, or manufacturer..."
                aria-label="Search medicines"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "ALL", label: "All" },
                  { id: "IN_STOCK", label: "In Stock" },
                  { id: "LIMITED_AVAILABILITY", label: "Limited" },
                  { id: "CURRENTLY_UNAVAILABLE", label: "Unavailable" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setHasSearched(true);
                    setStatusFilter(tab.id);
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    statusFilter === tab.id
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Results */}
          {loading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
              <span>Searching pharmacy stock disclosure...</span>
            </div>
          ) : displayedMedicines.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">
                No matching public medicine entries found.
              </p>
              <p className="text-xs text-slate-500">
                Please contact the pharmacy directly by phone or WhatsApp to check
                whether an item is available at the counter.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                      <th className="py-3 pr-4 font-semibold">Medicine / Brand</th>
                      <th className="py-3 px-4 font-semibold">Generic Name</th>
                      <th className="py-3 px-4 font-semibold">Manufacturer</th>
                      <th className="py-3 px-4 font-semibold">Strength &amp; Form</th>
                      <th className="py-3 px-4 font-semibold">Pack Size</th>
                      {hospitalPricingEnabled && (
                        <>
                          <th className="py-3 px-4 font-semibold">PTR (₹)</th>
                          <th className="py-3 px-4 font-semibold">PTC (₹)</th>
                        </>
                      )}
                      <th className="py-3 px-4 font-semibold">Availability</th>
                      <th className="py-3 pl-4 font-semibold text-right">
                        Last Stock Update
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayedMedicines.map((med) => {
                      const meta = STATUS_META[med.availabilityStatus];
                      const Icon = meta.icon;
                      return (
                        <tr key={med.id} className="hover:bg-slate-50/80">
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-slate-900">
                              {med.medicineName}
                            </p>
                            {med.brandName && med.brandName !== med.medicineName && (
                              <p className="text-xs text-slate-500">
                                Brand: {med.brandName}
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">
                            {med.genericName || "—"}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            {med.manufacturer || "—"}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">
                            {[med.strength, med.dosageForm]
                              .filter(Boolean)
                              .join(" • ") || "—"}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            {med.packSize || "—"}
                          </td>
                          {hospitalPricingEnabled && (
                            <>
                              <td className="py-3.5 px-4 font-medium text-slate-700">
                                {med.ptrPrice ? `₹${med.ptrPrice}` : "—"}
                              </td>
                              <td className="py-3.5 px-4 font-semibold text-slate-900">
                                {med.ptcPrice ? `₹${med.ptcPrice}` : "—"}
                              </td>
                            </>
                          )}
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.className}`}
                            >
                              <Icon className="h-3.5 w-3.5 shrink-0" />
                              <span>{meta.label}</span>
                            </span>
                          </td>
                          <td className="py-3.5 pl-4 text-right text-xs text-slate-500 whitespace-nowrap">
                            {formatIndianDateOnly(med.lastStockUpdatedAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {displayedMedicines.map((med) => {
                  const meta = STATUS_META[med.availabilityStatus];
                  const Icon = meta.icon;
                  return (
                    <div
                      key={med.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">
                            {med.medicineName}
                          </h3>
                          {med.brandName && (
                            <p className="text-xs text-slate-500">
                              Brand: {med.brandName}
                            </p>
                          )}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold shrink-0 ${meta.className}`}
                        >
                          <Icon className="h-3 w-3" />
                          <span>{meta.label}</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                        <div>
                          <span className="font-semibold text-slate-700">Generic: </span>
                          {med.genericName || "—"}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700">Mfr: </span>
                          {med.manufacturer || "—"}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700">Form: </span>
                          {[med.strength, med.dosageForm].filter(Boolean).join(" • ") || "—"}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700">Pack: </span>
                          {med.packSize || "—"}
                        </div>
                        {hospitalPricingEnabled && (
                          <>
                            <div>
                              <span className="font-semibold text-slate-700">PTR: </span>
                              {med.ptrPrice ? `₹${med.ptrPrice}` : "—"}
                            </div>
                            <div>
                              <span className="font-semibold text-slate-700">PTC: </span>
                              {med.ptcPrice ? `₹${med.ptcPrice}` : "—"}
                            </div>
                          </>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 border-t border-slate-200 pt-2">
                        Updated: {formatIndianDateOnly(med.lastStockUpdatedAt)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-500">
                <span>
                  Showing {displayedMedicines.length} of {total} matching public
                  entries
                </span>
                {compactHomeMode && (
                  <Link
                    href="/medicines"
                    className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:text-emerald-800"
                  >
                    <span>View full stock disclosure &amp; history →</span>
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
