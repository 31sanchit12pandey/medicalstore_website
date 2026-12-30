import { AlertCircle, CheckCircle2, UserCheck } from "lucide-react";

interface PharmacistCardProps {
  isDemoMode: boolean;
  pharmacistName: string;
  pharmacistRegistrationNo: string;
  pharmacistQualification: string;
  pharmacistQualificationVerified: boolean;
  pharmacistDesignation: string;
  pharmacistPhotoUrl: string;
  pharmacistVerified: boolean;
}

export function PharmacistCard({
  isDemoMode,
  pharmacistName,
  pharmacistRegistrationNo,
  pharmacistQualification,
  pharmacistQualificationVerified,
  pharmacistDesignation,
  pharmacistPhotoUrl,
  pharmacistVerified,
}: PharmacistCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Appointed Registered Pharmacist
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Supervising pharmacist registered for licensed dispensing
            </p>
          </div>
        </div>

        {pharmacistVerified ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isDemoMode ? "Demo Sample Record" : "Verified Pharmacist"}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Pending Verification</span>
          </span>
        )}
      </div>

      {!pharmacistVerified ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900">
          Registered pharmacist identity, registration number, and photograph are
          pending verification by the pharmacy owner.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <div className="w-40 sm:w-44 shrink-0">
            {pharmacistPhotoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pharmacistPhotoUrl}
                alt={`Photograph of ${pharmacistName || "Registered Pharmacist"}`}
                className="w-full aspect-[4/4.5] rounded-2xl object-cover border border-slate-200 bg-slate-50 shadow-xs"
              />
            ) : (
              <div className="w-full aspect-[4/4.5] rounded-2xl border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center p-4 text-center text-xs text-slate-500">
                <UserCheck className="h-8 w-8 text-slate-400 mb-2" />
                <span>Pharmacist photograph not uploaded yet</span>
              </div>
            )}
          </div>

          <dl className="flex-1 w-full grid grid-cols-1 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Full Name
              </dt>
              <dd className="mt-1 text-base font-bold text-slate-900">
                {pharmacistName || "Not provided"}
              </dd>
            </div>

            <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Designation
              </dt>
              <dd className="mt-1 font-medium text-slate-800">
                {pharmacistDesignation || "Registered Pharmacist"}
              </dd>
            </div>

            <div className="rounded-xl bg-emerald-50/70 p-3.5 border border-emerald-200">
              <dt className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                Pharmacy Council Registration Number
              </dt>
              <dd className="mt-1 font-bold text-emerald-950">
                {pharmacistRegistrationNo || "Not provided"}
              </dd>
            </div>

            {pharmacistQualificationVerified && pharmacistQualification && (
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Verified Qualification
                </dt>
                <dd className="mt-1 font-medium text-slate-800">
                  {pharmacistQualification}
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}
