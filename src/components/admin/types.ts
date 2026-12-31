import type { AvailabilityStatus } from "@prisma/client";
import type {
  ComplianceReadinessResult,
  OpeningHourDay,
  StockFreshnessResult,
} from "@/lib/compliance";

export interface AdminProfileDTO {
  id: string;
  isDemoMode: boolean;
  pharmacyName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  logoUrl: string;
  storePhotoUrl: string;

  addressLine1: string;
  addressLine2: string;
  locality: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  contactVerified: boolean;

  drugLicenceNumber: string;
  licenceHolderName: string;
  licensedPremisesAddress: string;
  licenceCategory: string;
  licenceValidFrom: string;
  licenceValidUntil: string;
  licenceVerified: boolean;
  licenceValidityVerified: boolean;

  pharmacistName: string;
  pharmacistRegistrationNo: string;
  pharmacistQualification: string;
  pharmacistQualificationVerified: boolean;
  pharmacistDesignation: string;
  pharmacistPhotoUrl: string;
  pharmacistVerified: boolean;

  aboutSummary: string;
  establishedYear: number | null;
  establishedYearVerified: boolean;
  services: string[];
  openingHours: OpeningHourDay[];
  hoursNote: string;

  stockUpdateFrequencyDays: number;
  lastStockPublishedAt: string | null;
  lastStockUpdatedByName: string;
  isHospitalPharmacy: boolean;
  enableHospitalPriceDisclosure: boolean;
  regulatoryNoticeText: string;
  complianceDisclaimerText: string;

  publicSiteUrl: string;
  googleSiteVerification: string;
  googleAnalyticsId: string;
  analyticsPrivacyNotice: string;
  contentApprovedForLaunch: boolean;
}

export interface AdminMedicineDTO {
  id: string;
  medicineName: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  availabilityStatus: AvailabilityStatus;
  ptrPrice: string | null;
  ptcPrice: string | null;
  isPublic: boolean;
  isDemoData: boolean;
  lastStockUpdatedAt: string;
}

export interface StockLogDTO {
  id: string;
  publishedAt: string;
  updatedByName: string;
  totalMedicines: number;
  inStockCount: number;
  limitedCount: number;
  unavailableCount: number;
  notes: string;
}

export interface AuditLogDTO {
  id: string;
  actorName: string;
  action: string;
  section: string;
  summary: string;
  createdAt: string;
}

export interface ContactInquiryDTO {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AdminInitialPayload {
  databaseConfigured: boolean;
  user: {
    userId: string;
    email: string;
    name: string;
    role: string;
  };
  profile: AdminProfileDTO;
  medicines: AdminMedicineDTO[];
  counts: {
    publicMedicineCount: number;
    totalMedicineCount: number;
    unreadInquiriesCount: number;
  };
  compliance: ComplianceReadinessResult;
  freshness: StockFreshnessResult;
  cloudinaryConfigured: boolean;
  stockLogs: StockLogDTO[];
  auditLogs: AuditLogDTO[];
  inquiries: ContactInquiryDTO[];
}
