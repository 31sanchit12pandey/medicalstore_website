import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const availabilityStatusSchema = z.enum([
  "IN_STOCK",
  "LIMITED_AVAILABILITY",
  "CURRENTLY_UNAVAILABLE",
]);

export const medicineInputSchema = z.object({
  medicineName: z
    .string()
    .trim()
    .min(2, "Medicine name must be at least 2 characters.")
    .max(160),
  brandName: z.string().trim().max(140).optional().default(""),
  genericName: z.string().trim().max(180).optional().default(""),
  manufacturer: z.string().trim().max(140).optional().default(""),
  strength: z.string().trim().max(80).optional().default(""),
  dosageForm: z.string().trim().max(80).optional().default(""),
  packSize: z.string().trim().max(80).optional().default(""),
  availabilityStatus: availabilityStatusSchema.default("IN_STOCK"),
  ptrPrice: z
    .union([z.number(), z.string(), z.null()])
    .optional()
    .transform((val) => {
      if (val === null || val === undefined || val === "") return null;
      const num = typeof val === "string" ? Number(val) : val;
      return Number.isFinite(num) && num >= 0 ? num : null;
    }),
  ptcPrice: z
    .union([z.number(), z.string(), z.null()])
    .optional()
    .transform((val) => {
      if (val === null || val === undefined || val === "") return null;
      const num = typeof val === "string" ? Number(val) : val;
      return Number.isFinite(num) && num >= 0 ? num : null;
    }),
  isPublic: z.boolean().optional().default(true),
});

export const openingHourDaySchema = z.object({
  day: z.string().trim().min(2).max(20),
  open: z.string().trim().max(20),
  close: z.string().trim().max(20),
  isClosed: z.boolean(),
});

export const profileUpdateSchema = z.object({
  section: z
    .enum([
      "profile",
      "licence",
      "pharmacist",
      "content",
      "hours",
      "contact",
      "regulatory",
      "seo",
    ])
    .optional(),
  isDemoMode: z.boolean().optional(),
  pharmacyName: z.string().trim().max(180).optional(),
  tagline: z.string().trim().max(240).optional(),
  heroHeadline: z.string().trim().max(200).optional(),
  heroSubheadline: z.string().trim().max(400).optional(),
  logoUrl: z.string().trim().max(500).optional(),
  storePhotoUrl: z.string().trim().max(500).optional(),

  addressLine1: z.string().trim().max(240).optional(),
  addressLine2: z.string().trim().max(240).optional(),
  locality: z.string().trim().max(120).optional(),
  city: z.string().trim().max(100).optional(),
  district: z.string().trim().max(100).optional(),
  state: z.string().trim().max(80).optional(),
  pincode: z.string().trim().max(12).optional(),
  phone: z.string().trim().max(40).optional(),
  whatsappNumber: z.string().trim().max(40).optional(),
  email: z.string().trim().max(160).optional(),
  googleMapsUrl: z.string().trim().max(800).optional(),
  googleMapsEmbedUrl: z.string().trim().max(1200).optional(),
  contactVerified: z.boolean().optional(),

  drugLicenceNumber: z.string().trim().max(120).optional(),
  licenceHolderName: z.string().trim().max(160).optional(),
  licensedPremisesAddress: z.string().trim().max(400).optional(),
  licenceCategory: z.string().trim().max(160).optional(),
  licenceValidFrom: z.string().trim().max(60).optional(),
  licenceValidUntil: z.string().trim().max(60).optional(),
  licenceVerified: z.boolean().optional(),
  licenceValidityVerified: z.boolean().optional(),

  pharmacistName: z.string().trim().max(160).optional(),
  pharmacistRegistrationNo: z.string().trim().max(120).optional(),
  pharmacistQualification: z.string().trim().max(160).optional(),
  pharmacistQualificationVerified: z.boolean().optional(),
  pharmacistDesignation: z.string().trim().max(120).optional(),
  pharmacistPhotoUrl: z.string().trim().max(500).optional(),
  pharmacistVerified: z.boolean().optional(),

  aboutSummary: z.string().trim().max(3000).optional(),
  establishedYear: z
    .union([z.number().int().min(1900).max(2100), z.null(), z.string()])
    .optional()
    .transform((val) => {
      if (val === null || val === undefined || val === "") return null;
      const n = typeof val === "string" ? parseInt(val, 10) : val;
      return Number.isFinite(n) && n >= 1900 && n <= 2100 ? n : null;
    }),
  establishedYearVerified: z.boolean().optional(),
  servicesJson: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
  openingHoursJson: z.array(openingHourDaySchema).max(7).optional(),
  hoursNote: z.string().trim().max(300).optional(),

  stockUpdateFrequencyDays: z.number().int().min(1).max(30).optional(),
  isHospitalPharmacy: z.boolean().optional(),
  enableHospitalPriceDisclosure: z.boolean().optional(),
  regulatoryNoticeText: z.string().trim().max(500).optional(),
  complianceDisclaimerText: z.string().trim().max(800).optional(),

  publicSiteUrl: z.string().trim().max(300).optional(),
  googleSiteVerification: z.string().trim().max(200).optional(),
  googleAnalyticsId: z.string().trim().max(60).optional(),
  analyticsPrivacyNotice: z.string().trim().max(600).optional(),
  contentApprovedForLaunch: z.boolean().optional(),
});

export const stockPublishSchema = z.object({
  updates: z
    .array(
      z.object({
        id: z.string().min(1),
        availabilityStatus: availabilityStatusSchema,
        isPublic: z.boolean().optional(),
        ptrPrice: z.union([z.number(), z.string(), z.null()]).optional(),
        ptcPrice: z.union([z.number(), z.string(), z.null()]).optional(),
      })
    )
    .optional()
    .default([]),
  notes: z.string().trim().max(500).optional().default(""),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  phone: z
    .string()
    .trim()
    .min(10, "Please enter a valid 10-digit phone number.")
    .max(20),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .or(z.literal(""))
    .optional()
    .default(""),
  message: z
    .string()
    .trim()
    .min(8, "Please write a brief message (at least 8 characters).")
    .max(1200),
});
