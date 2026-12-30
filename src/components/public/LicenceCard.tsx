import { AlertCircle, CheckCircle2, FileBadge2 } from "lucide-react";

interface LicenceCardProps {
  isDemoMode: boolean;
  pharmacyName: string;
  drugLicenceNumber: string;
  licenceHolderName: string;
  licensedPremisesAddress: string;
  licenceCategory: string;
  licenceValidFrom: string;
  licenceValidUntil: string;
  licenceVerified: boolean;
  licenceValidityVerified: boolean;
}

export function LicenceCard({
  isDemoMode,
  pharmacyName,
  drugLicenceNumber,
  licenceHolderName,
  licensedPremisesAddress,
  licenceCategory,
  licenceValidFrom,
  licenceValidUntil,
  licenceVerified,
  licenceValidityVerified,
}: LicenceCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
            <FileBadge2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Pharmacy Drug Licence Disclosure
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Public regulatory record provided by the pharmacy owner
            </p>
          </div>
        </div>

        {licenceVerified ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isDemoMode ? "Demo Sample Record" : "Verified Record"}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Pending Verification</span>
          </span>
        )}
      </div>

      {!licenceVerified ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900">
          Drug licence details have not been verified for public display yet. Only
          owner-verified licence records are published on this portal.
        </div>
      ) : (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Official Pharmacy Name
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {pharmacyName || "Not provided"}
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Drug Licence Number
            </dt>
            <dd className="mt-1 font-bold text-emerald-900">
              {drugLicenceNumber || "Not provided"}
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Licence Holder Name
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {licenceHolderName || "Not provided"}
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Licence Category
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {licenceCategory || "Not specified"}
            </dd>
          </div>

          <div className="sm:col-span-2 rounded-xl bg-slate-50 p-4 border border-slate-100">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Licensed Premises Address
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {licensedPremisesAddress || "Not provided"}
            </dd>
          </div>

          {licenceValidityVerified && (licenceValidFrom || licenceValidUntil) && (
            <div className="sm:col-span-2 rounded-xl bg-emerald-50/60 p-4 border border-emerald-200">
              <dt className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                Verified Licence Validity
              </dt>
              <dd className="mt-1 font-semibold text-emerald-950">
                {[licenceValidFrom && `From ${licenceValidFrom}`, licenceValidUntil && `Until ${licenceValidUntil}`]
                  .filter(Boolean)
                  .join(" • ")}
              </dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
