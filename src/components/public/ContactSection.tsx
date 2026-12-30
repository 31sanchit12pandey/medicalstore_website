"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import {
  formatTelLink,
  formatWhatsAppLink,
  type OpeningHourDay,
} from "@/lib/compliance";

interface ContactSectionProps {
  pharmacyName: string;
  fullAddress: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  openingHours: OpeningHourDay[];
  hoursNote: string;
  contactVerified: boolean;
}

export function ContactSection({
  pharmacyName,
  fullAddress,
  phone,
  whatsappNumber,
  email,
  googleMapsUrl,
  googleMapsEmbedUrl,
  openingHours,
  hoursNote,
  contactVerified,
}: ContactSectionProps) {
  const [name, setName] = useState("");
  const [callerPhone, setCallerPhone] = useState("");
  const [callerEmail, setCallerEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const telHref = formatTelLink(phone);
  const waHref = formatWhatsAppLink(
    whatsappNumber,
    `Hello ${pharmacyName || "Pharmacy Team"}, I would like to confirm medicine availability.`
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: callerPhone,
          email: callerEmail,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({
          type: "error",
          text: data.error || "Please check the form fields and try again.",
        });
      } else {
        setStatusMessage({
          type: "success",
          text: data.message,
        });
        setName("");
        setCallerPhone("");
        setCallerEmail("");
        setMessage("");
      }
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error. Please call or WhatsApp the pharmacy directly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="py-12 sm:py-16 bg-white border-t border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
            Visit or Contact Us
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Store Location, Hours &amp; Contact
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Confirm medicine availability by phone or WhatsApp before visiting, or
            send an inquiry to the pharmacy desk.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Store Details, Hours & Map */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-5">
              {!contactVerified && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
                  Contact details are pending final owner verification.
                </div>
              )}

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Pharmacy Address
                  </p>
                  <p className="mt-1 text-sm sm:text-base font-semibold text-slate-900">
                    {fullAddress || "Address not configured yet"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {telHref && (
                  <a
                    href={telHref}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition-colors"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call {phone}</span>
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600" />
                    <span>WhatsApp Pharmacy</span>
                  </a>
                )}
                {googleMapsUrl && (
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Open in Google Maps</span>
                  </a>
                )}
              </div>

              {email && (
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Mail className="h-4 w-4 text-emerald-700" />
                  <a href={`mailto:${email}`} className="hover:underline">
                    {email}
                  </a>
                </div>
              )}

              {/* Opening Hours */}
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Clock className="h-4 w-4 text-emerald-700" />
                  <span>Opening &amp; Closing Hours</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
                  {openingHours.map((day) => (
                    <div
                      key={day.day}
                      className="flex items-center justify-between border-b border-slate-200/70 py-1"
                    >
                      <span className="font-medium text-slate-700">{day.day}</span>
                      <span
                        className={
                          day.isClosed
                            ? "text-rose-700 font-medium"
                            : "text-slate-900 font-semibold"
                        }
                      >
                        {day.isClosed ? "Closed" : `${day.open} – ${day.close}`}
                      </span>
                    </div>
                  ))}
                </div>
                {hoursNote && (
                  <p className="text-xs text-slate-600">{hoursNote}</p>
                )}
              </div>
            </div>

            {/* Map Embed (only if configured) */}
            {googleMapsEmbedUrl ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 h-64">
                <iframe
                  title={`Map location for ${pharmacyName}`}
                  src={googleMapsEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : googleMapsUrl ? (
              <div className="rounded-2xl border border-slate-200 bg-emerald-50/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Google Maps Directions
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Open the verified store location pin in Google Maps for turn-by-turn
                    directions.
                  </p>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 shrink-0"
                >
                  <MapPin className="h-4 w-4" />
                  <span>View Map Location</span>
                </a>
              </div>
            ) : null}
          </div>

          {/* Right: Validated Contact Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-4"
            >
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Send a Store Inquiry
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Do not submit sensitive medical records. For immediate stock
                  confirmation, call or WhatsApp directly.
                </p>
              </div>

              {statusMessage && (
                <div
                  className={`rounded-xl border px-4 py-3 text-sm flex items-start gap-2 ${
                    statusMessage.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-rose-50 border-rose-200 text-rose-900"
                  }`}
                >
                  {statusMessage.type === "success" && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-phone"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Phone Number *
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  minLength={10}
                  maxLength={20}
                  value={callerPhone}
                  onChange={(e) => setCallerPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Email (Optional)
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={callerEmail}
                  onChange={(e) => setCallerEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Inquiry Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={8}
                  maxLength={1200}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about store timings, directions, or medicine availability..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? "Sending Inquiry..." : "Submit Inquiry"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
