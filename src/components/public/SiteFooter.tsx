import Link from "next/link";
import { Lock, MapPin, Phone, ShieldCheck, UserCheck } from "lucide-react";
import { formatIndianDate, formatTelLink, formatWhatsAppLink } from "@/lib/compliance";

interface SiteFooterProps {
  isDemoMode: boolean;
  pharmacyName: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  drugLicenceNumber: string;
  licenceVerified: boolean;
  pharmacistName: string;
  pharmacistRegistrationNo: string;
  pharmacistVerified: boolean;
  lastStockPublishedAt: Date | string | null;
  complianceDisclaimerText: string;
}

export function SiteFooter({
  isDemoMode,
  pharmacyName,
  address,
  phone,
  whatsappNumber,
  email,
  drugLicenceNumber,
  licenceVerified,
  pharmacistName,
  pharmacistRegistrationNo,
  pharmacistVerified,
  lastStockPublishedAt,
  complianceDisclaimerText,
}: SiteFooterProps) {
  const telHref = formatTelLink(phone);
  const waHref = formatWhatsAppLink(
    whatsappNumber,
    `Hello ${pharmacyName || "Pharmacy Team"}, I would like to confirm medicine availability.`
  );

  return (
    <footer className="mt-auto bg-emerald-950 text-emerald-100 border-t border-emerald-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Store Info */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-white">
              {pharmacyName || "Registered Medical Store"}
            </h2>
            {isDemoMode && (
              <span className="inline-block rounded-md bg-amber-400/20 border border-amber-300/40 px-2 py-0.5 text-xs font-semibold text-amber-200">
                Sample Demo Data
              </span>
            )}
            <p className="text-sm text-emerald-200/90 flex items-start gap-2">
              <MapPin className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{address || "Address not yet configured"}</span>
            </p>
            {telHref && (
              <p className="text-sm flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-400 shrink-0" />
                <a href={telHref} className="hover:text-white transition-colors">
                  {phone}
                </a>
              </p>
            )}
            {waHref && (
              <p className="text-sm">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-300 hover:text-white underline underline-offset-4"
                >
                  Message on WhatsApp
                </a>
              </p>
            )}
            {email && (
              <p className="text-sm text-emerald-200/90">{email}</p>
            )}
          </div>

          {/* Regulatory & Pharmacist Summary */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
              Regulatory Disclosures
            </h3>
            <div className="text-sm space-y-2">
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-white">Drug Licence</p>
                  <p className="text-emerald-200/90">
                    {licenceVerified && drugLicenceNumber
                      ? drugLicenceNumber
                      : "Pending verification"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <UserCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-white">Registered Pharmacist</p>
                  <p className="text-emerald-200/90">
                    {pharmacistVerified && pharmacistName
                      ? `${pharmacistName}${pharmacistRegistrationNo ? ` (${pharmacistRegistrationNo})` : ""}`
                      : "Pending verification"}
                  </p>
                </div>
              </div>
              <p className="text-xs text-emerald-300/90 pt-1">
                Last stock update: {formatIndianDate(lastStockPublishedAt)}
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/medicines" className="hover:text-white transition-colors">
                  Medicines &amp; Stock Disclosure
                </Link>
              </li>
              <li>
                <Link href="/licence" className="hover:text-white transition-colors">
                  Pharmacy Licence &amp; Pharmacist
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us &amp; Opening Hours
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact &amp; Location
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Disclaimer */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
              Policies &amp; Notice
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/medicines#disclaimer"
                  className="hover:text-white transition-colors"
                >
                  Medicine Availability Disclaimer
                </Link>
              </li>
            </ul>
            <p className="text-xs leading-relaxed text-emerald-200/80 pt-1">
              {complianceDisclaimerText}
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-emerald-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-300/80">
          <p>
            © {new Date().getFullYear()} {pharmacyName || "Registered Medical Store"}.
            Public pharmacy information portal (Uttar Pradesh, India).
          </p>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-white transition-colors"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Pharmacy Owner Login</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
