import type { PharmacyProfile } from "@prisma/client";

export interface OpeningHourDay {
  day: string;
  open: string;
  close: string;
  isClosed: boolean;
}

export interface StockFreshnessResult {
  status: "CURRENT" | "DUE_SOON" | "OVERDUE" | "NEVER_PUBLISHED";
  daysSinceUpdate: number | null;
  hoursSinceUpdate: number | null;
  isOverdue: boolean;
  frequencyDays: number;
  lastPublishedAt: Date | null;
}

export function getStockFreshness(
  lastPublishedAt: Date | string | null | undefined,
  frequencyDays = 7
): StockFreshnessResult {
  const freq = Math.max(1, frequencyDays || 7);
  if (!lastPublishedAt) {
    return {
      status: "NEVER_PUBLISHED",
      daysSinceUpdate: null,
      hoursSinceUpdate: null,
      isOverdue: true,
      frequencyDays: freq,
      lastPublishedAt: null,
    };
  }

  const publishedDate =
    typeof lastPublishedAt === "string"
      ? new Date(lastPublishedAt)
      : lastPublishedAt;

  if (Number.isNaN(publishedDate.getTime())) {
    return {
      status: "NEVER_PUBLISHED",
      daysSinceUpdate: null,
      hoursSinceUpdate: null,
      isOverdue: true,
      frequencyDays: freq,
      lastPublishedAt: null,
    };
  }

  const diffMs = Math.max(0, Date.now() - publishedDate.getTime());
  const hoursSinceUpdate = Math.floor(diffMs / (1000 * 60 * 60));
  const daysSinceUpdate = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (daysSinceUpdate > freq) {
    return {
      status: "OVERDUE",
      daysSinceUpdate,
      hoursSinceUpdate,
      isOverdue: true,
      frequencyDays: freq,
      lastPublishedAt: publishedDate,
    };
  }

  if (daysSinceUpdate >= Math.max(1, freq - 1)) {
    return {
      status: "DUE_SOON",
      daysSinceUpdate,
      hoursSinceUpdate,
      isOverdue: false,
      frequencyDays: freq,
      lastPublishedAt: publishedDate,
    };
  }

  return {
    status: "CURRENT",
    daysSinceUpdate,
    hoursSinceUpdate,
    isOverdue: false,
    frequencyDays: freq,
    lastPublishedAt: publishedDate,
  };
}

export function isProductionUrlValid(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host.endsWith(".local") ||
      host.includes("ngrok") ||
      host.includes("trycloudflare")
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function normalizeSiteUrl(rawUrl: string | null | undefined): string {
  if (!rawUrl) return "";
  return rawUrl.trim().replace(/\/+$/, "");
}

export interface ComplianceCheckItem {
  key: string;
  label: string;
  passed: boolean;
  severity: "required" | "recommended";
  section: string;
  detail: string;
}

export interface ComplianceReadinessResult {
  scorePercent: number;
  passedCount: number;
  totalCount: number;
  missingRequiredCount: number;
  checks: ComplianceCheckItem[];
}

export function evaluateComplianceReadiness(
  profile: PharmacyProfile,
  publicMedicineCount: number
): ComplianceReadinessResult {
  const freshness = getStockFreshness(
    profile.lastStockPublishedAt,
    profile.stockUpdateFrequencyDays
  );

  const isDemoPhoto =
    profile.pharmacistPhotoUrl.includes("/images/demo-") ||
    profile.pharmacistPhotoUrl.trim() === "";

  const checks: ComplianceCheckItem[] = [
    {
      key: "live_mode",
      label: "Live production mode enabled (not Demo Mode)",
      passed: !profile.isDemoMode,
      severity: "required",
      section: "profile",
      detail: profile.isDemoMode
        ? "Currently displaying synthetic demo data. Switch to Live Mode after verifying real pharmacy records."
        : "Live mode is active.",
    },
    {
      key: "pharmacy_name",
      label: "Official pharmacy name configured",
      passed: profile.pharmacyName.trim().length >= 3,
      severity: "required",
      section: "profile",
      detail: profile.pharmacyName || "Missing official pharmacy name.",
    },
    {
      key: "address",
      label: "Complete licensed premises address, city & pincode",
      passed:
        profile.addressLine1.trim().length > 0 &&
        profile.city.trim().length > 0 &&
        profile.pincode.trim().length === 6,
      severity: "required",
      section: "contact",
      detail:
        profile.city && profile.pincode
          ? `${profile.city}, ${profile.state} - ${profile.pincode}`
          : "Address, city, or 6-digit pincode incomplete.",
    },
    {
      key: "drug_licence",
      label: "Drug licence number, holder & verification confirmed",
      passed:
        profile.drugLicenceNumber.trim().length >= 4 &&
        profile.licenceHolderName.trim().length >= 2 &&
        profile.licenceVerified,
      severity: "required",
      section: "licence",
      detail: profile.licenceVerified
        ? `Verified: ${profile.drugLicenceNumber}`
        : "Drug licence details are missing or not marked verified.",
    },
    {
      key: "pharmacist",
      label: "Registered pharmacist name, UP registration no. & verification",
      passed:
        profile.pharmacistName.trim().length >= 2 &&
        profile.pharmacistRegistrationNo.trim().length >= 4 &&
        profile.pharmacistVerified,
      severity: "required",
      section: "pharmacist",
      detail: profile.pharmacistVerified
        ? `Verified: ${profile.pharmacistName} (${profile.pharmacistRegistrationNo})`
        : "Pharmacist registration details missing or unverified.",
    },
    {
      key: "pharmacist_photo",
      label: "Actual registered pharmacist photograph uploaded",
      passed: profile.isDemoMode
        ? profile.pharmacistPhotoUrl.trim().length > 0
        : !isDemoPhoto,
      severity: "required",
      section: "pharmacist",
      detail: !isDemoPhoto
        ? "Pharmacist photo uploaded."
        : "Upload an actual photograph of the appointed registered pharmacist.",
    },
    {
      key: "contact_verified",
      label: "Phone / WhatsApp contact verified",
      passed: profile.phone.trim().length >= 10 && profile.contactVerified,
      severity: "required",
      section: "contact",
      detail: profile.contactVerified
        ? `Verified phone: ${profile.phone}`
        : "Verify store phone number and contact details.",
    },
    {
      key: "stock_fresh",
      label: `Medicine catalogue populated & updated within ${profile.stockUpdateFrequencyDays} days`,
      passed: publicMedicineCount > 0 && !freshness.isOverdue,
      severity: "required",
      section: "stock",
      detail:
        publicMedicineCount === 0
          ? "No public medicine records available."
          : freshness.isOverdue
            ? "Weekly stock disclosure is overdue or never published."
            : `Updated within ${profile.stockUpdateFrequencyDays}-day schedule.`,
    },
    {
      key: "production_url",
      label: "Production HTTPS domain configured for QR & SEO",
      passed: isProductionUrlValid(
        profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
      ),
      severity: "recommended",
      section: "qr",
      detail: isProductionUrlValid(
        profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
      )
        ? normalizeSiteUrl(
            profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
          )
        : "Set the real deployed domain (not localhost) before printing counter QR codes.",
    },
    {
      key: "content_approval",
      label: "Owner content review & launch approval recorded",
      passed: profile.contentApprovedForLaunch,
      severity: "recommended",
      section: "profile",
      detail: profile.contentApprovedForLaunch
        ? "Owner launch approval recorded."
        : "Confirm all public disclosures have been reviewed with the pharmacy owner.",
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const totalCount = checks.length;
  const missingRequiredCount = checks.filter(
    (c) => c.severity === "required" && !c.passed
  ).length;
  const scorePercent = Math.round((passedCount / totalCount) * 100);

  return {
    scorePercent,
    passedCount,
    totalCount,
    missingRequiredCount,
    checks,
  };
}

export function parseOpeningHours(raw: unknown): OpeningHourDay[] {
  const defaultHours: OpeningHourDay[] = [
    { day: "Monday", open: "09:00", close: "21:30", isClosed: false },
    { day: "Tuesday", open: "09:00", close: "21:30", isClosed: false },
    { day: "Wednesday", open: "09:00", close: "21:30", isClosed: false },
    { day: "Thursday", open: "09:00", close: "21:30", isClosed: false },
    { day: "Friday", open: "09:00", close: "21:30", isClosed: false },
    { day: "Saturday", open: "09:00", close: "21:30", isClosed: false },
    { day: "Sunday", open: "10:00", close: "14:00", isClosed: false },
  ];

  if (!Array.isArray(raw) || raw.length === 0) return defaultHours;
  return raw.map((item, idx) => ({
    day:
      typeof item?.day === "string"
        ? item.day
        : defaultHours[idx]?.day ?? `Day ${idx + 1}`,
    open: typeof item?.open === "string" ? item.open : "09:00",
    close: typeof item?.close === "string" ? item.close : "21:00",
    isClosed: Boolean(item?.isClosed),
  }));
}

export function parseServices(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

export function formatIndianDate(date: Date | string | null | undefined): string {
  if (!date) return "Not yet updated";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "Not yet updated";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(d);
}

export function formatIndianDateOnly(
  date: Date | string | null | undefined
): string {
  if (!date) return "Not yet updated";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "Not yet updated";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(d);
}

export function formatWhatsAppLink(
  whatsappNumber: string,
  message?: string
): string {
  const digits = whatsappNumber.replace(/\D/g, "");
  if (!digits) return "";
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${normalized}${query}`;
}

export function formatTelLink(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
}
