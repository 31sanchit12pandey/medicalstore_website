import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { formatIndianDate, type StockFreshnessResult } from "@/lib/compliance";

interface StockFreshnessBannerProps {
  freshness: StockFreshnessResult;
  updatedByName?: string;
}

export function StockFreshnessBanner({
  freshness,
  updatedByName,
}: StockFreshnessBannerProps) {
  if (freshness.isOverdue) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5 text-amber-950 shadow-xs"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-bold text-amber-950">
              {freshness.status === "NEVER_PUBLISHED"
                ? "Stock Disclosure Not Yet Published"
                : `Stale Stock Notice — Last updated ${freshness.daysSinceUpdate} day(s) ago`}
            </p>
            <p className="text-amber-900 leading-relaxed">
              {freshness.status === "NEVER_PUBLISHED"
                ? "The pharmacy owner has not published a live stock disclosure yet."
                : `The configured update interval is every ${freshness.frequencyDays} days. Actual last published update: ${formatIndianDate(freshness.lastPublishedAt)}${updatedByName ? ` by ${updatedByName}` : ""}.`}{" "}
              Displayed availability may be outdated. Please call or WhatsApp the
              pharmacy before visiting.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 sm:p-5 text-emerald-950">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-emerald-950">
              Stock Disclosure Current (Schedule: Every {freshness.frequencyDays}{" "}
              days)
            </p>
            <p className="text-emerald-800">
              Last published:{" "}
              <span className="font-semibold">
                {formatIndianDate(freshness.lastPublishedAt)}
              </span>
              {updatedByName ? ` • Updated by ${updatedByName}` : ""}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-full bg-emerald-100 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Clock className="h-3.5 w-3.5" />
          <span>
            {freshness.daysSinceUpdate === 0
              ? "Updated today"
              : `${freshness.daysSinceUpdate} day(s) ago`}
          </span>
        </span>
      </div>
    </div>
  );
}
