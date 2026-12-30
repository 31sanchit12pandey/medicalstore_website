import type { Metadata } from "next";
import {
  buildFullAddress,
  PublicPageLayout,
} from "@/components/public/PublicPageLayout";
import { getPublicSiteData } from "@/lib/pharmacy-service";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicSiteData();
  return buildPageMetadata({
    profile,
    pageTitle: "Privacy Policy",
    description: `Privacy policy for the public website of ${profile.pharmacyName || "our pharmacy"}.`,
    path: "/privacy-policy",
  });
}

export default async function PrivacyPolicyPage() {
  const { profile } = await getPublicSiteData();
  const fullAddress = buildFullAddress(profile);

  return (
    <PublicPageLayout profile={profile}>
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Privacy Policy
            </h1>
            <p className="text-xs text-slate-500">
              Applies to: {profile.pharmacyName || "Registered Medical Store"}
              {fullAddress ? ` • ${fullAddress}` : ""}
            </p>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                1. Public Information Purpose
              </h2>
              <p>
                This website serves solely as a public information and medicine
                availability disclosure portal for our retail pharmacy. We do not
                publish patient records, prescriptions, purchase history, or
                internal inventory quantities on this website.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                2. Contact Form Inquiries
              </h2>
              <p>
                When you submit an inquiry via the Contact Us form, we collect
                your name, phone number, optional email address, and message
                solely to respond to your question about store timings or
                medicine availability. Please do not submit sensitive medical or
                prescription documents through the public inquiry form.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                3. Analytics &amp; Cookies
              </h2>
              <p>
                {profile.googleAnalyticsId
                  ? profile.analyticsPrivacyNotice
                  : "No third-party advertising or Google Analytics tracking scripts are currently active on this website."}
              </p>
              <p>
                Essential authentication cookies are used strictly for the
                pharmacy owner&apos;s administrative login and are not set for
                public visitors.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                4. Contact for Privacy Questions
              </h2>
              <p>
                For any questions regarding information submitted via this site,
                contact us at{" "}
                {profile.phone || profile.email || "the pharmacy desk"}.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}
