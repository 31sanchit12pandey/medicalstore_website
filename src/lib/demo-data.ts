import type { AvailabilityStatus } from "@prisma/client";
import type { OpeningHourDay } from "./compliance";

export const DEMO_OPENING_HOURS: OpeningHourDay[] = [
  { day: "Monday", open: "08:30", close: "21:30", isClosed: false },
  { day: "Tuesday", open: "08:30", close: "21:30", isClosed: false },
  { day: "Wednesday", open: "08:30", close: "21:30", isClosed: false },
  { day: "Thursday", open: "08:30", close: "21:30", isClosed: false },
  { day: "Friday", open: "08:30", close: "21:30", isClosed: false },
  { day: "Saturday", open: "08:30", close: "21:30", isClosed: false },
  { day: "Sunday", open: "10:00", close: "14:00", isClosed: false },
];

export const DEMO_SERVICES: string[] = [
  "Prescription & OTC Dispensing by Registered Pharmacist",
  "Cold-Chain Storage for Temperature-Sensitive Medicines",
  "Generic & Branded Medicine Availability Verification",
  "Blood Glucose & Blood Pressure Basic Monitoring Support",
  "Surgical Dressings, First-Aid & Essential Healthcare Supplies",
];

export const DEMO_PHARMACY_PROFILE = {
  id: "default",
  isDemoMode: true,
  pharmacyName: "Arogya Seva Medical Store (Demo)",
  tagline: "Public Pharmacy Information & Stock Disclosure Portal — Sample Preview",
  heroHeadline: "Your Trusted Neighbourhood Pharmacy",
  heroSubheadline:
    "Find pharmacy information, check medicine availability and connect with our pharmacy team.",
  logoUrl: "/images/demo-logo.svg",
  storePhotoUrl: "/images/demo-store.svg",

  addressLine1: "Shop No. 14, Sample Market Complex",
  addressLine2: "Near City Hospital Crossing, Gomti Nagar",
  locality: "Gomti Nagar",
  city: "Lucknow",
  district: "Lucknow",
  state: "Uttar Pradesh",
  pincode: "226010",
  phone: "+91 98000 00000",
  whatsappNumber: "+91 98000 00000",
  email: "contact@sample-pharmacy-demo.in",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Gomti+Nagar+Lucknow+Uttar+Pradesh+226010",
  googleMapsEmbedUrl: "",
  contactVerified: true,

  drugLicenceNumber: "UP-LKO-DEMO-20-21-0000",
  licenceHolderName: "Sample Proprietor Name (Demo)",
  licensedPremisesAddress:
    "Shop No. 14, Sample Market Complex, Gomti Nagar, Lucknow, Uttar Pradesh - 226010",
  licenceCategory: "Retail Drug Licence — Form 20 & Form 21 (Sample)",
  licenceValidFrom: "01 Jan 2024 (Sample)",
  licenceValidUntil: "31 Dec 2028 (Sample)",
  licenceVerified: true,
  licenceValidityVerified: true,

  pharmacistName: "Shri Sample Pharmacist (Demo)",
  pharmacistRegistrationNo: "UPPC-DEMO-00000",
  pharmacistQualification: "D.Pharm (Sample Qualification)",
  pharmacistQualificationVerified: true,
  pharmacistDesignation: "Appointed Registered Pharmacist",
  pharmacistPhotoUrl: "/images/demo-pharmacist.svg",
  pharmacistVerified: true,

  aboutSummary:
    "This is a clearly labelled demonstration profile showing how an individual retail pharmacy in Uttar Pradesh presents verified drug licence disclosures, registered pharmacist details, and weekly medicine availability to local residents. Before publishing for a live client, replace every demo field with verified store records in the Admin Dashboard.",
  establishedYear: 2018,
  establishedYearVerified: true,
  servicesJson: DEMO_SERVICES,
  openingHoursJson: DEMO_OPENING_HOURS,
  hoursNote: "Open on public holidays with morning hours (10:00 AM – 2:00 PM).",

  stockUpdateFrequencyDays: 7,
  lastStockPublishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  lastStockUpdatedByName: "Pharmacy Owner (Demo)",
  isHospitalPharmacy: false,
  enableHospitalPriceDisclosure: false,
  regulatoryNoticeText:
    "Medicine availability may change. Please contact the pharmacy to confirm before visiting.",
  complianceDisclaimerText:
    "Information displayed on this website is provided by the pharmacy for public reference. This website does not recommend medicines, suggest substitutions, or provide prescription advice.",

  publicSiteUrl: "",
  googleSiteVerification: "",
  googleAnalyticsId: "",
  analyticsPrivacyNotice:
    "When Google Analytics is configured by the pharmacy, basic anonymous traffic metrics are collected in accordance with our Privacy Policy.",
  contentApprovedForLaunch: false,
};

export interface DemoMedicineSeed {
  medicineName: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  availabilityStatus: AvailabilityStatus;
  ptrPrice: string;
  ptcPrice: string;
}

export const DEMO_MEDICINES: DemoMedicineSeed[] = [
  {
    medicineName: "Dolo 650 Tablet",
    brandName: "Dolo 650",
    genericName: "Paracetamol IP",
    manufacturer: "Micro Labs Ltd",
    strength: "650 mg",
    dosageForm: "Tablet",
    packSize: "Strip of 15 Tablets",
    availabilityStatus: "IN_STOCK",
    ptrPrice: "24.50",
    ptcPrice: "33.76",
  },
  {
    medicineName: "Augmentin 625 Duo Tablet",
    brandName: "Augmentin 625 Duo",
    genericName: "Amoxicillin & Clavulanate Potassium",
    manufacturer: "GlaxoSmithKline Pharmaceuticals",
    strength: "500 mg + 125 mg",
    dosageForm: "Tablet",
    packSize: "Strip of 10 Tablets",
    availabilityStatus: "IN_STOCK",
    ptrPrice: "160.20",
    ptcPrice: "200.89",
  },
  {
    medicineName: "Glycomet 500 SR Tablet",
    brandName: "Glycomet 500 SR",
    genericName: "Metformin Hydrochloride Sustained Release",
    manufacturer: "USV Pvt Ltd",
    strength: "500 mg",
    dosageForm: "Tablet SR",
    packSize: "Strip of 20 Tablets",
    availabilityStatus: "IN_STOCK",
    ptrPrice: "32.10",
    ptcPrice: "42.50",
  },
  {
    medicineName: "Telma 40 Tablet",
    brandName: "Telma 40",
    genericName: "Telmisartan IP",
    manufacturer: "Glenmark Pharmaceuticals",
    strength: "40 mg",
    dosageForm: "Tablet",
    packSize: "Strip of 15 Tablets",
    availabilityStatus: "IN_STOCK",
    ptrPrice: "142.00",
    ptcPrice: "184.00",
  },
  {
    medicineName: "Pan-D Capsule PR",
    brandName: "Pan-D",
    genericName: "Pantoprazole & Domperidone",
    manufacturer: "Alkem Laboratories Ltd",
    strength: "40 mg + 30 mg",
    dosageForm: "Capsule PR",
    packSize: "Strip of 15 Capsules",
    availabilityStatus: "IN_STOCK",
    ptrPrice: "152.00",
    ptcPrice: "199.00",
  },
  {
    medicineName: "Azithral 500 Tablet",
    brandName: "Azithral 500",
    genericName: "Azithromycin IP",
    manufacturer: "Alembic Pharmaceuticals",
    strength: "500 mg",
    dosageForm: "Tablet",
    packSize: "Strip of 5 Tablets",
    availabilityStatus: "LIMITED_AVAILABILITY",
    ptrPrice: "95.00",
    ptcPrice: "119.50",
  },
  {
    medicineName: "Atorva 10 Tablet",
    brandName: "Atorva 10",
    genericName: "Atorvastatin IP",
    manufacturer: "Zydus Lifesciences",
    strength: "10 mg",
    dosageForm: "Tablet",
    packSize: "Strip of 15 Tablets",
    availabilityStatus: "IN_STOCK",
    ptrPrice: "78.00",
    ptcPrice: "103.50",
  },
  {
    medicineName: "Thyronorm 50 mcg Tablet",
    brandName: "Thyronorm 50",
    genericName: "Levothyroxine Sodium IP",
    manufacturer: "Abbott India Ltd",
    strength: "50 mcg",
    dosageForm: "Tablet",
    packSize: "Bottle of 120 Tablets",
    availabilityStatus: "IN_STOCK",
    ptrPrice: "140.00",
    ptcPrice: "178.40",
  },
  {
    medicineName: "Shelcal 500 Tablet",
    brandName: "Shelcal 500",
    genericName: "Calcium & Vitamin D3",
    manufacturer: "Torrent Pharmaceuticals",
    strength: "500 mg + 250 IU",
    dosageForm: "Tablet",
    packSize: "Strip of 15 Tablets",
    availabilityStatus: "IN_STOCK",
    ptrPrice: "104.00",
    ptcPrice: "131.30",
  },
  {
    medicineName: "Asthalin Inhaler 100 mcg",
    brandName: "Asthalin",
    genericName: "Salbutamol Sulphate",
    manufacturer: "Cipla Ltd",
    strength: "100 mcg/actuation",
    dosageForm: "Pressurised Inhaler",
    packSize: "200 Metered Doses",
    availabilityStatus: "LIMITED_AVAILABILITY",
    ptrPrice: "128.00",
    ptcPrice: "162.80",
  },
  {
    medicineName: "Lantus SoloStar Pen",
    brandName: "Lantus SoloStar",
    genericName: "Insulin Glargine",
    manufacturer: "Sanofi India Ltd",
    strength: "100 IU/mL",
    dosageForm: "Prefilled Pen (Cold Chain)",
    packSize: "3 mL Pen",
    availabilityStatus: "LIMITED_AVAILABILITY",
    ptrPrice: "525.00",
    ptcPrice: "660.00",
  },
  {
    medicineName: "Electral ORS Powder",
    brandName: "Electral",
    genericName: "Oral Rehydration Salts WHO Formula",
    manufacturer: "FDC Limited",
    strength: "21.8 g",
    dosageForm: "Oral Powder Sachet",
    packSize: "1 Sachet (21.8 g)",
    availabilityStatus: "IN_STOCK",
    ptrPrice: "17.20",
    ptcPrice: "22.50",
  },
  {
    medicineName: "Cetzine 10 Tablet",
    brandName: "Cetzine",
    genericName: "Cetirizine Hydrochloride IP",
    manufacturer: "Dr. Reddy's Laboratories",
    strength: "10 mg",
    dosageForm: "Tablet",
    packSize: "Strip of 10 Tablets",
    availabilityStatus: "IN_STOCK",
    ptrPrice: "14.50",
    ptcPrice: "19.80",
  },
  {
    medicineName: "Becozym C Forte Tablet",
    brandName: "Becozym C Forte",
    genericName: "Vitamin B-Complex with Vitamin C",
    manufacturer: "Bayer Pharmaceuticals",
    strength: "Standard",
    dosageForm: "Tablet",
    packSize: "Strip of 15 Tablets",
    availabilityStatus: "CURRENTLY_UNAVAILABLE",
    ptrPrice: "24.00",
    ptcPrice: "31.20",
  },
];
