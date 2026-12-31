"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  Eye,
  FileBadge2,
  Globe,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Pill,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Store,
  UserCheck,
  X,
} from "lucide-react";
import { formatIndianDate } from "@/lib/compliance";
import { AdminCatalogueModule } from "./AdminCatalogueModule";
import { AdminQrModule } from "./AdminQrModule";
import { ImageUploadField } from "./ImageUploadField";
import type {
  AdminInitialPayload,
  AdminProfileDTO,
  ContactInquiryDTO,
} from "./types";

type TabId =
  | "overview"
  | "profile"
  | "licence"
  | "pharmacist"
  | "catalogue"
  | "stock"
  | "content"
  | "hours"
  | "contact"
  | "qr"
  | "preview"
  | "history";

const TABS: Array<{ id: TabId; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Pharmacy Profile", icon: Store },
  { id: "licence", label: "Licence Details", icon: FileBadge2 },
  { id: "pharmacist", label: "Our Pharmacist", icon: UserCheck },
  { id: "catalogue", label: "Medicine Catalogue", icon: Pill },
  { id: "stock", label: "Weekly Stock Update", icon: CalendarClock },
  { id: "content", label: "Content & SEO", icon: Globe },
  { id: "hours", label: "Opening Hours", icon: Clock },
  { id: "contact", label: "Contact & Inquiries", icon: MapPin },
  { id: "qr", label: "QR Code & PDF", icon: QrCode },
  { id: "preview", label: "Website Preview", icon: Eye },
  { id: "history", label: "Update History", icon: History },
];

export function AdminDashboardClient({
  initial,
}: {
  initial: AdminInitialPayload;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState<AdminProfileDTO>(initial.profile);
  const [medicines, setMedicines] = useState(initial.medicines);
  const [counts, setCounts] = useState(initial.counts);
  const [compliance, setCompliance] = useState(initial.compliance);
  const [freshness, setFreshness] = useState(initial.freshness);
  const [stockLogs, setStockLogs] = useState(initial.stockLogs);
  const [auditLogs, setAuditLogs] = useState(initial.auditLogs);
  const [inquiries, setInquiries] = useState<ContactInquiryDTO[]>(
    initial.inquiries
  );

  const [servicesText, setServicesText] = useState(
    initial.profile.services.join("\n")
  );
  const [saving, setSaving] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const refreshAll = useCallback(async () => {
    const [profileRes, medsRes, inqRes] = await Promise.all([
      fetch("/api/admin/profile"),
      fetch("/api/admin/medicines"),
      fetch("/api/admin/inquiries"),
    ]);

    if (profileRes.status === 401) {
      router.push("/admin/login");
      return;
    }

    if (profileRes.ok) {
      const pData = await profileRes.json();
      setProfile(pData.profile);
      setServicesText((pData.profile.services || []).join("\n"));
      setCounts(pData.counts);
      setCompliance(pData.compliance);
      setFreshness(pData.freshness);
      setStockLogs(pData.stockLogs || []);
      setAuditLogs(pData.auditLogs || []);
    }
    if (medsRes.ok) {
      const mData = await medsRes.json();
      setMedicines(mData.medicines || []);
    }
    if (inqRes.ok) {
      const iData = await inqRes.json();
      setInquiries(iData.inquiries || []);
    }
  }, [router]);

  async function saveProfileSection(
    section: string,
    payload: Record<string, unknown>
  ) {
    setSaving(true);
    setStatusBanner(null);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner({
          type: "error",
          text: data.error || "Failed to save settings.",
        });
        return;
      }
      setStatusBanner({
        type: "success",
        text: `Saved ${section} updates to database.`,
      });
      await refreshAll();
    } catch {
      setStatusBanner({
        type: "error",
        text: "Network error while saving settings.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleHandover(
    action:
      | "switch_to_live_blank"
      | "switch_to_live_keep_template"
      | "clear_demo_data"
      | "enable_demo_mode"
  ) {
    const confirmMessages: Record<typeof action, string> = {
      switch_to_live_blank:
        "Switch to Live Mode and erase all synthetic demo data so you can enter verified pharmacy records?",
      switch_to_live_keep_template:
        "Switch to Live Mode while resetting all verification flags?",
      clear_demo_data: "Delete all synthetic demo medicines and demo stock logs?",
      enable_demo_mode:
        "Switch website back to Demo Mode with synthetic sample data?",
    };

    if (!window.confirm(confirmMessages[action])) return;

    setSaving(true);
    setStatusBanner(null);
    try {
      const res = await fetch("/api/admin/handover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner({ type: "error", text: data.error || "Action failed." });
        return;
      }
      setStatusBanner({
        type: "success",
        text: "Mode & data handover action completed.",
      });
      await refreshAll();
    } catch {
      setStatusBanner({ type: "error", text: "Network error during handover." });
    } finally {
      setSaving(false);
    }
  }

  async function handleMarkInquiry(id: string, isRead: boolean) {
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isRead }),
    });
    if (res.ok) {
      await refreshAll();
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setStatusBanner({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    setSaving(true);
    setStatusBanner(null);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner({
          type: "error",
          text: data.error || "Could not update password.",
        });
        return;
      }
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setStatusBanner({
        type: "success",
        text: "Owner password updated successfully.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-emerald-950 text-white border-b border-emerald-900 no-print">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden rounded-lg p-1.5 hover:bg-emerald-900"
              aria-label="Toggle admin menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            <Store className="h-6 w-6 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <p className="font-bold text-sm sm:text-base truncate">
                {profile.pharmacyName || "Pharmacy Website Manager"}
              </p>
              <p className="text-[11px] text-emerald-300 truncate">
                Signed in as {initial.user.name} ({initial.user.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span
              className={`hidden sm:inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${
                profile.isDemoMode
                  ? "bg-amber-400 text-amber-950"
                  : "bg-emerald-400 text-emerald-950"
              }`}
            >
              {profile.isDemoMode ? "DEMO MODE" : "LIVE MODE"}
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700 px-3 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 mx-auto w-full max-w-[1440px] flex">
        {/* Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? "block fixed inset-y-16 left-0 z-20 w-64" : "hidden"
          } lg:block lg:static lg:w-64 shrink-0 bg-white border-r border-slate-200 p-4 space-y-1 overflow-y-auto no-print`}
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileMenuOpen(false);
                  setStatusBanner(null);
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-emerald-700 text-white font-semibold"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </span>
                {tab.id === "contact" && counts.unreadInquiriesCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active
                        ? "bg-white text-emerald-900"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {counts.unreadInquiriesCount}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 space-y-6">
          {!initial.databaseConfigured && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-950 no-print">
              <strong>Read-Only Demo Preview (No Database Connected):</strong>{" "}
              You can inspect all 12 management modules and download preview QR
              codes. Configure PostgreSQL (<code>DATABASE_URL</code>) in
              environment variables to save edits permanently.
            </div>
          )}

          {statusBanner && (
            <div
              className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 no-print ${
                statusBanner.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-rose-50 border-rose-200 text-rose-900"
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusBanner.text}</span>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900">
                    Website &amp; Compliance Overview
                  </h1>
                  <p className="text-sm text-slate-600">
                    Manage public disclosures, weekly stock updates, and QR
                    counter access.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => refreshAll()}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer self-start"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Refresh Status</span>
                </button>
              </div>

              {freshness.isOverdue && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-950">
                      <p className="font-bold">
                        Weekly Stock Disclosure Overdue
                      </p>
                      <p className="text-amber-900">
                        {freshness.lastPublishedAt
                          ? `Last published ${freshness.daysSinceUpdate} day(s) ago on ${formatIndianDate(freshness.lastPublishedAt)}.`
                          : "No stock disclosure has been published yet."}{" "}
                        The public website is displaying a stale-data warning.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("stock")}
                    className="rounded-xl bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 shrink-0 cursor-pointer"
                  >
                    Update Stock Now
                  </button>
                </div>
              )}

              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Readiness Score
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-emerald-700">
                    {compliance.scorePercent}%
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {compliance.passedCount} of {compliance.totalCount} checks
                    passed
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Public Medicines
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-slate-900">
                    {counts.publicMedicineCount}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {counts.totalMedicineCount} total in current mode
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Last Stock Publish
                  </p>
                  <p className="mt-2 text-sm font-bold text-slate-900">
                    {formatIndianDate(profile.lastStockPublishedAt)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Schedule: Every {profile.stockUpdateFrequencyDays} days
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Unread Inquiries
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-slate-900">
                    {counts.unreadInquiriesCount}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("contact")}
                    className="mt-1 text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Open Inbox →
                  </button>
                </div>
              </div>

              {/* UPFSDA Compliance Checklist */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2.5">
                    <ClipboardList className="h-5 w-5 text-emerald-700" />
                    <h2 className="text-lg font-bold text-slate-900">
                      UPFSDA &amp; Launch Readiness Checklist
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    {compliance.missingRequiredCount} required item(s) pending
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {compliance.checks.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setActiveTab(item.section as TabId)}
                      className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                        item.passed
                          ? "border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50"
                          : "border-amber-200 bg-amber-50/60 hover:bg-amber-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900">
                          {item.label}
                        </p>
                        {item.passed ? (
                          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                        ) : (
                          <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{item.detail}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. PHARMACY PROFILE & HANDOVER */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900">
                  Pharmacy Profile &amp; Branding
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Official Pharmacy Name *
                    </label>
                    <input
                      value={profile.pharmacyName}
                      onChange={(e) =>
                        setProfile({ ...profile, pharmacyName: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tagline
                    </label>
                    <input
                      value={profile.tagline}
                      onChange={(e) =>
                        setProfile({ ...profile, tagline: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Headline
                    </label>
                    <input
                      value={profile.heroHeadline}
                      onChange={(e) =>
                        setProfile({ ...profile, heroHeadline: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Supporting Text
                    </label>
                    <input
                      value={profile.heroSubheadline}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          heroSubheadline: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ImageUploadField
                    label="Pharmacy Logo"
                    purpose="logo"
                    value={profile.logoUrl}
                    onChange={(url) => setProfile({ ...profile, logoUrl: url })}
                    cloudinaryConfigured={initial.cloudinaryConfigured}
                    helperText="PNG, JPG or WebP up to 4 MB."
                  />
                  <ImageUploadField
                    label="Storefront Photograph"
                    purpose="store"
                    value={profile.storePhotoUrl}
                    onChange={(url) =>
                      setProfile({ ...profile, storePhotoUrl: url })
                    }
                    cloudinaryConfigured={initial.cloudinaryConfigured}
                    helperText="Actual exterior or counter photograph of your pharmacy."
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.contentApprovedForLaunch}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        contentApprovedForLaunch: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-emerald-700"
                  />
                  <span>
                    Owner has reviewed and approved all public pharmacy content
                    for launch
                  </span>
                </label>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    saveProfileSection("profile", {
                      pharmacyName: profile.pharmacyName,
                      tagline: profile.tagline,
                      heroHeadline: profile.heroHeadline,
                      heroSubheadline: profile.heroSubheadline,
                      logoUrl: profile.logoUrl,
                      storePhotoUrl: profile.storePhotoUrl,
                      contentApprovedForLaunch:
                        profile.contentApprovedForLaunch,
                    })
                  }
                  className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Pharmacy Profile"}
                </button>
              </div>

              {/* Client Handover & Demo Mode Controls */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Demo Mode &amp; Client Handover Controls
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Synthetic demo data is kept strictly isolated from live
                      pharmacy records.
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      profile.isDemoMode
                        ? "bg-amber-100 text-amber-900"
                        : "bg-emerald-100 text-emerald-900"
                    }`}
                  >
                    Active Mode:{" "}
                    {profile.isDemoMode ? "DEMO PREVIEW" : "LIVE PRODUCTION"}
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  {profile.isDemoMode ? (
                    <>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleHandover("switch_to_live_blank")}
                        className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                      >
                        Switch to Live Mode &amp; Clear Demo Data (Client
                        Handover)
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          handleHandover("switch_to_live_keep_template")
                        }
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                      >
                        Switch to Live Mode (Reset Verification Flags)
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleHandover("clear_demo_data")}
                        className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 cursor-pointer"
                      >
                        Purge Any Remaining Demo Records
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleHandover("enable_demo_mode")}
                        className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                      >
                        Switch Back to Demo Preview Mode
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3. LICENCE DETAILS */}
          {activeTab === "licence" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Drug Licence Details (UPFSDA Disclosure)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Only fields marked verified are shown as verified on the
                  public website. Never enter unverified or placeholder licence
                  numbers in live mode.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Drug Licence Number *
                  </label>
                  <input
                    value={profile.drugLicenceNumber}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        drugLicenceNumber: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Licence Category (e.g. Form 20 &amp; 21 Retail)
                  </label>
                  <input
                    value={profile.licenceCategory}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        licenceCategory: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Licence Holder Name *
                  </label>
                  <input
                    value={profile.licenceHolderName}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        licenceHolderName: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Valid From
                    </label>
                    <input
                      value={profile.licenceValidFrom}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          licenceValidFrom: e.target.value,
                        })
                      }
                      placeholder="DD MMM YYYY"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Valid Until
                    </label>
                    <input
                      value={profile.licenceValidUntil}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          licenceValidUntil: e.target.value,
                        })
                      }
                      placeholder="DD MMM YYYY"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Licensed Premises Address *
                  </label>
                  <textarea
                    rows={2}
                    value={profile.licensedPremisesAddress}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        licensedPremisesAddress: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs">
                <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.licenceVerified}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        licenceVerified: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-emerald-700"
                  />
                  <span>
                    I confirm these drug licence details match the original
                    issued UPFSDA / Drug Control licence
                  </span>
                </label>

                <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.licenceValidityVerified}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        licenceValidityVerified: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-emerald-700"
                  />
                  <span>
                    Display verified licence validity dates on the public website
                  </span>
                </label>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  saveProfileSection("licence", {
                    drugLicenceNumber: profile.drugLicenceNumber,
                    licenceCategory: profile.licenceCategory,
                    licenceHolderName: profile.licenceHolderName,
                    licensedPremisesAddress: profile.licensedPremisesAddress,
                    licenceValidFrom: profile.licenceValidFrom,
                    licenceValidUntil: profile.licenceValidUntil,
                    licenceVerified: profile.licenceVerified,
                    licenceValidityVerified: profile.licenceValidityVerified,
                  })
                }
                className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                {saving ? "Saving..." : "Save Licence Details"}
              </button>
            </div>
          )}

          {/* 4. REGISTERED PHARMACIST */}
          {activeTab === "pharmacist" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Registered Pharmacist Profile
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload the actual photograph and verified registration number
                  of the appointed registered pharmacist.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pharmacist Full Name *
                  </label>
                  <input
                    value={profile.pharmacistName}
                    onChange={(e) =>
                      setProfile({ ...profile, pharmacistName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    UP State Pharmacy Council Reg. No. *
                  </label>
                  <input
                    value={profile.pharmacistRegistrationNo}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        pharmacistRegistrationNo: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Professional Designation
                  </label>
                  <input
                    value={profile.pharmacistDesignation}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        pharmacistDesignation: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Qualification (e.g. D.Pharm / B.Pharm)
                  </label>
                  <input
                    value={profile.pharmacistQualification}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        pharmacistQualification: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Pharmacist Photograph"
                purpose="pharmacist"
                value={profile.pharmacistPhotoUrl}
                onChange={(url) =>
                  setProfile({ ...profile, pharmacistPhotoUrl: url })
                }
                cloudinaryConfigured={initial.cloudinaryConfigured}
                helperText="Upload a clear portrait photograph of the appointed registered pharmacist."
              />

              <div className="space-y-2 rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs">
                <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.pharmacistVerified}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        pharmacistVerified: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-emerald-700"
                  />
                  <span>
                    I confirm pharmacist identity and registration number are
                    verified against the UP Pharmacy Council certificate
                  </span>
                </label>

                <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.pharmacistQualificationVerified}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        pharmacistQualificationVerified: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-emerald-700"
                  />
                  <span>Display verified pharmacist qualification publicly</span>
                </label>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  saveProfileSection("pharmacist", {
                    pharmacistName: profile.pharmacistName,
                    pharmacistRegistrationNo: profile.pharmacistRegistrationNo,
                    pharmacistDesignation: profile.pharmacistDesignation,
                    pharmacistQualification: profile.pharmacistQualification,
                    pharmacistQualificationVerified:
                      profile.pharmacistQualificationVerified,
                    pharmacistPhotoUrl: profile.pharmacistPhotoUrl,
                    pharmacistVerified: profile.pharmacistVerified,
                  })
                }
                className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                {saving ? "Saving..." : "Save Pharmacist Profile"}
              </button>
            </div>
          )}

          {/* 5 & 6. CATALOGUE & WEEKLY STOCK */}
          {(activeTab === "catalogue" || activeTab === "stock") && (
            <AdminCatalogueModule
              mode={activeTab}
              profile={profile}
              medicines={medicines}
              onRefresh={refreshAll}
              onUpdateRegulatorySettings={(partial) =>
                saveProfileSection("regulatory", partial)
              }
            />
          )}

          {/* 7. CONTENT & SEO */}
          {activeTab === "content" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900">
                About Us, Regulatory Notices &amp; Google SEO
              </h2>

              <div className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    About Us Introduction
                  </label>
                  <textarea
                    rows={4}
                    value={profile.aboutSummary}
                    onChange={(e) =>
                      setProfile({ ...profile, aboutSummary: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Established Year (Optional)
                    </label>
                    <input
                      type="number"
                      min={1900}
                      max={2100}
                      value={profile.establishedYear ?? ""}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          establishedYear: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 pb-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={profile.establishedYearVerified}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          establishedYearVerified: e.target.checked,
                        })
                      }
                      className="rounded border-slate-300 text-emerald-700"
                    />
                    <span>Established year is verified (show publicly)</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pharmacy Services (One per line)
                  </label>
                  <textarea
                    rows={4}
                    value={servicesText}
                    onChange={(e) => setServicesText(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Medicine Availability Notice
                    </label>
                    <textarea
                      rows={2}
                      value={profile.regulatoryNoticeText}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          regulatoryNoticeText: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Footer Compliance Disclaimer
                    </label>
                    <textarea
                      rows={2}
                      value={profile.complianceDisclaimerText}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          complianceDisclaimerText: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-4">
                  <h3 className="text-base font-bold text-slate-900">
                    Google Search Console &amp; Analytics
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Google Search Console Verification Code
                      </label>
                      <input
                        value={profile.googleSiteVerification}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            googleSiteVerification: e.target.value,
                          })
                        }
                        placeholder="Meta tag content token only"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Google Analytics GA4 Measurement ID (Optional)
                      </label>
                      <input
                        value={profile.googleAnalyticsId}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            googleAnalyticsId: e.target.value,
                          })
                        }
                        placeholder="G-XXXXXXXXXX"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Analytics Privacy Policy Disclosure
                    </label>
                    <input
                      value={profile.analyticsPrivacyNotice}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          analyticsPrivacyNotice: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  saveProfileSection("content", {
                    aboutSummary: profile.aboutSummary,
                    establishedYear: profile.establishedYear,
                    establishedYearVerified: profile.establishedYearVerified,
                    servicesJson: servicesText
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                    regulatoryNoticeText: profile.regulatoryNoticeText,
                    complianceDisclaimerText: profile.complianceDisclaimerText,
                    googleSiteVerification: profile.googleSiteVerification,
                    googleAnalyticsId: profile.googleAnalyticsId,
                    analyticsPrivacyNotice: profile.analyticsPrivacyNotice,
                  })
                }
                className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                {saving ? "Saving..." : "Save Content & SEO Settings"}
              </button>
            </div>
          )}

          {/* 8. OPENING HOURS */}
          {activeTab === "hours" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900">
                Store Opening &amp; Closing Hours
              </h2>

              <div className="space-y-3">
                {profile.openingHours.map((day, idx) => (
                  <div
                    key={day.day}
                    className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
                  >
                    <span className="font-semibold text-slate-900">
                      {day.day}
                    </span>
                    <input
                      type="text"
                      disabled={day.isClosed}
                      value={day.open}
                      onChange={(e) => {
                        const copy = [...profile.openingHours];
                        copy[idx] = { ...day, open: e.target.value };
                        setProfile({ ...profile, openingHours: copy });
                      }}
                      placeholder="09:00"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-50"
                    />
                    <input
                      type="text"
                      disabled={day.isClosed}
                      value={day.close}
                      onChange={(e) => {
                        const copy = [...profile.openingHours];
                        copy[idx] = { ...day, close: e.target.value };
                        setProfile({ ...profile, openingHours: copy });
                      }}
                      placeholder="21:30"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-50"
                    />
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={day.isClosed}
                        onChange={(e) => {
                          const copy = [...profile.openingHours];
                          copy[idx] = { ...day, isClosed: e.target.checked };
                          setProfile({ ...profile, openingHours: copy });
                        }}
                        className="rounded border-slate-300 text-emerald-700"
                      />
                      <span>Closed</span>
                    </label>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Holiday / Additional Hours Note
                </label>
                <input
                  value={profile.hoursNote}
                  onChange={(e) =>
                    setProfile({ ...profile, hoursNote: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  saveProfileSection("hours", {
                    openingHoursJson: profile.openingHours,
                    hoursNote: profile.hoursNote,
                  })
                }
                className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                {saving ? "Saving..." : "Save Opening Hours"}
              </button>
            </div>
          )}

          {/* 9. CONTACT & INQUIRIES */}
          {activeTab === "contact" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900">
                  Address, Phone, WhatsApp &amp; Google Maps
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Address Line 1 *
                    </label>
                    <input
                      value={profile.addressLine1}
                      onChange={(e) =>
                        setProfile({ ...profile, addressLine1: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Address Line 2 / Landmark
                    </label>
                    <input
                      value={profile.addressLine2}
                      onChange={(e) =>
                        setProfile({ ...profile, addressLine2: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Locality / Area
                    </label>
                    <input
                      value={profile.locality}
                      onChange={(e) =>
                        setProfile({ ...profile, locality: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      City *
                    </label>
                    <input
                      value={profile.city}
                      onChange={(e) =>
                        setProfile({ ...profile, city: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      District
                    </label>
                    <input
                      value={profile.district}
                      onChange={(e) =>
                        setProfile({ ...profile, district: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        State
                      </label>
                      <input
                        value={profile.state}
                        onChange={(e) =>
                          setProfile({ ...profile, state: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Pincode *
                      </label>
                      <input
                        value={profile.pincode}
                        onChange={(e) =>
                          setProfile({ ...profile, pincode: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile({ ...profile, phone: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      WhatsApp Number
                    </label>
                    <input
                      value={profile.whatsappNumber}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          whatsappNumber: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Store Email
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile({ ...profile, email: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Google Maps Share URL
                    </label>
                    <input
                      type="url"
                      value={profile.googleMapsUrl}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          googleMapsUrl: e.target.value,
                        })
                      }
                      placeholder="https://maps.google.com/..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Google Maps Embed iframe URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={profile.googleMapsEmbedUrl}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          googleMapsEmbedUrl: e.target.value,
                        })
                      }
                      placeholder="https://www.google.com/maps/embed?pb=..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.contactVerified}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        contactVerified: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-emerald-700"
                  />
                  <span>
                    Contact phone, WhatsApp, and store location pin have been
                    verified
                  </span>
                </label>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    saveProfileSection("contact", {
                      addressLine1: profile.addressLine1,
                      addressLine2: profile.addressLine2,
                      locality: profile.locality,
                      city: profile.city,
                      district: profile.district,
                      state: profile.state,
                      pincode: profile.pincode,
                      phone: profile.phone,
                      whatsappNumber: profile.whatsappNumber,
                      email: profile.email,
                      googleMapsUrl: profile.googleMapsUrl,
                      googleMapsEmbedUrl: profile.googleMapsEmbedUrl,
                      contactVerified: profile.contactVerified,
                    })
                  }
                  className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Contact Information"}
                </button>
              </div>

              {/* Customer Inquiries Inbox */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-emerald-700" />
                  <h3 className="text-base font-bold text-slate-900">
                    Customer Website Inquiries ({inquiries.length})
                  </h3>
                </div>

                {inquiries.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No customer inquiries submitted yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className={`rounded-xl border p-4 text-sm space-y-2 ${
                          inq.isRead
                            ? "border-slate-200 bg-slate-50"
                            : "border-emerald-200 bg-emerald-50/40"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-slate-900">
                              {inq.name}
                            </span>{" "}
                            <span className="text-slate-600">• {inq.phone}</span>
                            {inq.email && (
                              <span className="text-slate-500">
                                {" "}
                                • {inq.email}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">
                              {formatIndianDate(inq.createdAt)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleMarkInquiry(inq.id, !inq.isRead)
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                              {inq.isRead ? "Mark Unread" : "Mark Read"}
                            </button>
                          </div>
                        </div>
                        <p className="text-slate-700">{inq.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 10. QR CODE & PDF */}
          {activeTab === "qr" && (
            <AdminQrModule
              profile={profile}
              onSaveSiteUrl={(publicSiteUrl) =>
                saveProfileSection("seo", { publicSiteUrl })
              }
            />
          )}

          {/* 11. WEBSITE PREVIEW */}
          {activeTab === "preview" && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Public Website Preview
                  </h2>
                  <p className="text-xs text-slate-500">
                    Inspect how customers see your public portal and SEO routes.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  {[
                    { href: "/", label: "Home" },
                    { href: "/medicines", label: "Medicines" },
                    { href: "/licence", label: "Licence" },
                    { href: "/about", label: "About" },
                    { href: "/contact", label: "Contact" },
                    { href: "/sitemap.xml", label: "sitemap.xml" },
                    { href: "/robots.txt", label: "robots.txt" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-slate-800 hover:bg-slate-100"
                    >
                      <span>{item.label}</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-300 bg-white overflow-hidden shadow-sm h-[72vh]">
                <iframe
                  title="Public Pharmacy Website Preview"
                  src="/"
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          )}

          {/* 12. UPDATE HISTORY & SECURITY */}
          {activeTab === "history" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900">
                  Stock Disclosure History
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-2.5 pr-3">Published</th>
                        <th className="py-2.5 px-3">User</th>
                        <th className="py-2.5 px-3">Counts (In / Lim / Unavail)</th>
                        <th className="py-2.5 pl-3">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stockLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="py-2.5 pr-3 whitespace-nowrap font-medium">
                            {formatIndianDate(log.publishedAt)}
                          </td>
                          <td className="py-2.5 px-3">{log.updatedByName}</td>
                          <td className="py-2.5 px-3 text-xs">
                            {log.totalMedicines} total ({log.inStockCount} /{" "}
                            {log.limitedCount} / {log.unavailableCount})
                          </td>
                          <td className="py-2.5 pl-3 text-xs text-slate-600">
                            {log.notes || "—"}
                          </td>
                        </tr>
                      ))}
                      {stockLogs.length === 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="py-6 text-center text-slate-500"
                          >
                            No stock disclosure updates recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900">
                  Admin Activity Log
                </h2>
                <div className="space-y-2 text-xs">
                  {auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5"
                    >
                      <div>
                        <span className="font-bold text-slate-900">
                          [{log.section}]
                        </span>{" "}
                        <span className="text-slate-700">{log.summary}</span>
                      </div>
                      <span className="text-slate-500 whitespace-nowrap">
                        {log.actorName} • {formatIndianDate(log.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleChangePassword}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
              >
                <h2 className="text-lg font-bold text-slate-900">
                  Change Owner Password
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <input
                    type="password"
                    required
                    placeholder="Current password"
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        currentPassword: e.target.value,
                      })
                    }
                    className="rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="New password (min 8 chars)"
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        newPassword: e.target.value,
                      })
                    }
                    className="rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Confirm new password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="rounded-xl border border-slate-300 px-3.5 py-2.5"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
