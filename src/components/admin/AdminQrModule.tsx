"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Printer,
  QrCode,
} from "lucide-react";
import { isProductionUrlValid, normalizeSiteUrl } from "@/lib/compliance";
import type { AdminProfileDTO } from "./types";

interface AdminQrModuleProps {
  profile: AdminProfileDTO;
  onSaveSiteUrl: (publicSiteUrl: string) => Promise<void>;
}

export function AdminQrModule({ profile, onSaveSiteUrl }: AdminQrModuleProps) {
  const [siteUrl, setSiteUrl] = useState(profile.publicSiteUrl || "");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  const normalized = normalizeSiteUrl(siteUrl);
  const productionValid = isProductionUrlValid(normalized);

  async function handleSaveUrl(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedNotice("");
    await onSaveSiteUrl(normalized);
    setSaving(false);
    setSavedNotice("Production domain URL updated.");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs no-print">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Counter QR Code &amp; Printable Poster
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Customers scan this QR code at the pharmacy counter to open your
              official website on Android &amp; iOS devices.
            </p>
          </div>
          {productionValid ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Production URL Valid</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Production URL Required</span>
            </span>
          )}
        </div>

        <form onSubmit={handleSaveUrl} className="flex flex-col sm:flex-row gap-3">
          <input
            type="url"
            value={siteUrl}
            onChange={(e) => setSiteUrl(e.target.value)}
            placeholder="https://www.yourpharmacy.in"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving..." : "Save Production URL"}
          </button>
        </form>

        {savedNotice && (
          <p className="text-xs font-semibold text-emerald-700">{savedNotice}</p>
        )}

        {!productionValid && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 space-y-1">
            <p className="font-bold">
              Never print a counter QR code pointing to localhost or a temporary
              preview URL.
            </p>
            <p>
              Enter your real deployed HTTPS domain (for example{" "}
              <code>https://www.arogyasevapharmacy.in</code>) above to unlock
              clean production PNG and PDF exports. You can still download a
              watermarked preview below to test layout.
            </p>
          </div>
        )}
      </div>

      {/* Printable Poster Preview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs max-w-2xl mx-auto text-center space-y-5">
        <div className="rounded-xl bg-emerald-950 text-white px-6 py-4">
          <h3 className="text-xl font-bold">
            {profile.pharmacyName || "Registered Medical Store"}
          </h3>
          <p className="text-xs text-emerald-200 mt-1">
            Official Pharmacy Information &amp; Stock Availability Portal
          </p>
        </div>

        <div className="flex justify-center py-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/admin/qr?format=svg&preview=true&t=${encodeURIComponent(normalized)}`}
            alt="Pharmacy Website QR Code"
            className="w-56 h-56 rounded-xl border border-emerald-200 p-2 bg-white"
          />
        </div>

        <div className="space-y-1">
          <p className="text-sm font-bold text-slate-900 inline-flex items-center gap-1.5">
            <QrCode className="h-4 w-4 text-emerald-700" />
            <span>Scan with your mobile camera</span>
          </p>
          <p className="text-sm font-semibold text-emerald-700 break-all">
            {productionValid ? normalized : "Preview URL (Set HTTPS domain first)"}
          </p>
          <p className="text-xs text-slate-500">
            View pharmacy licence, registered pharmacist profile, and latest
            medicine stock availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-slate-100 no-print">
          <a
            href={`/api/admin/qr?format=png${productionValid ? "" : "&preview=true"}`}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Download className="h-4 w-4" />
            <span>
              {productionValid ? "Download PNG" : "Download Preview PNG"}
            </span>
          </a>
          <a
            href={`/api/admin/qr?format=pdf${productionValid ? "" : "&preview=true"}`}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
          >
            <FileText className="h-4 w-4" />
            <span>
              {productionValid
                ? "Download Counter Poster (PDF)"
                : "Download Preview PDF"}
            </span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print Poster</span>
          </button>
        </div>
      </div>
    </div>
  );
}
