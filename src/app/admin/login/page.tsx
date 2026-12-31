import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getOrCreatePharmacyProfile } from "@/lib/pharmacy-service";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

import { isDatabaseConfigured } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pharmacy Owner Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const profile = await getOrCreatePharmacyProfile();

  return (
    <AdminLoginForm
      pharmacyName={profile.pharmacyName || "Pharmacy Website Portal"}
      isDemoMode={profile.isDemoMode}
      databaseConfigured={isDatabaseConfigured()}
    />
  );
}
