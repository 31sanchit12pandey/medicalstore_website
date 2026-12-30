"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  Clock,
  MapPin,
  Menu,
  Phone,
  ShieldPlus,
  X,
} from "lucide-react";
import type { OpeningHourDay } from "@/lib/compliance";
import { formatTelLink } from "@/lib/compliance";

interface SiteHeaderProps {
  isDemoMode: boolean;
  pharmacyName: string;
  logoUrl: string;
  phone: string;
  city: string;
  locality: string;
  state: string;
  openingHours: OpeningHourDay[];
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/medicines", label: "Medicines & Availability" },
  { href: "/#pharmacist", label: "Our Pharmacist" },
  { href: "/licence", label: "Pharmacy Licence" },
  { href: "/contact", label: "Contact Us" },
];

export function SiteHeader({
  isDemoMode,
  pharmacyName,
  logoUrl,
  phone,
  city,
  locality,
  state,
  openingHours,
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const locationSummary = [locality, city, state].filter(Boolean).join(", ");
  const weekday = openingHours[0];
  const hoursSummary = weekday
    ? weekday.isClosed
      ? "Hours: See schedule"
      : `${weekday.open} – ${weekday.close}`
    : "See opening hours";
  const telHref = formatTelLink(phone);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {isDemoMode && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs sm:text-sm text-amber-900">
          <div className="mx-auto max-w-7xl flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>
                <strong>DEMO MODE:</strong> Displaying clearly labelled synthetic
                sample pharmacy data for preview only. Replace with verified store
                records before publishing.
              </span>
            </div>
            <Link
              href="/admin"
              className="inline-flex items-center rounded-md bg-amber-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-800 transition-colors shrink-0"
            >
              Owner Setup
            </Link>
          </div>
        </div>
      )}

      {/* Top Information Bar */}
      <div className="bg-emerald-950 text-emerald-50 text-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-y-1.5 gap-x-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="font-semibold text-white">
              {pharmacyName || "Registered Medical Store"}
            </span>
            {locationSummary && (
              <span className="inline-flex items-center gap-1.5 text-emerald-100">
                <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>{locationSummary}</span>
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-1.5 text-emerald-100">
              <Clock className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>{hoursSummary}</span>
            </span>
            {telHref ? (
              <a
                href={telHref}
                className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-emerald-300 transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>{phone}</span>
              </a>
            ) : (
              <span className="text-emerald-200">Phone not yet configured</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={`${pharmacyName || "Pharmacy"} logo`}
                className="h-10 w-10 rounded-xl object-cover border border-emerald-100 bg-emerald-50 shrink-0"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shrink-0">
                <ShieldPlus className="h-5 w-5" />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-base sm:text-lg font-bold text-slate-900 leading-tight">
                {pharmacyName || "Registered Medical Store"}
              </p>
              <p className="truncate text-xs text-emerald-700 font-medium">
                {city ? `${city}, ${state}` : "Uttar Pradesh, India"}
              </p>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : !item.href.includes("#") && pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-emerald-50 text-emerald-800 font-semibold"
                      : "text-slate-700 hover:bg-slate-100 hover:text-emerald-800"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {telHref && (
              <a
                href={telHref}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>Call Store</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
            >
              {item.label}
            </Link>
          ))}
          {telHref && (
            <a
              href={telHref}
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Phone className="h-4 w-4" />
              <span>Call {phone}</span>
            </a>
          )}
        </div>
      )}
    </header>
  );
}
