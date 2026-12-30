"use client";

import { useState } from "react";
import type { AvailabilityStatus } from "@prisma/client";
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Send,
  Trash2,
} from "lucide-react";
import { formatIndianDate } from "@/lib/compliance";
import type { AdminMedicineDTO, AdminProfileDTO } from "./types";

interface AdminCatalogueModuleProps {
  mode: "catalogue" | "stock";
  profile: AdminProfileDTO;
  medicines: AdminMedicineDTO[];
  onRefresh: () => Promise<void>;
  onUpdateRegulatorySettings: (partial: Partial<AdminProfileDTO>) => Promise<void>;
}

const EMPTY_FORM = {
  medicineName: "",
  brandName: "",
  genericName: "",
  manufacturer: "",
  strength: "",
  dosageForm: "",
  packSize: "",
  availabilityStatus: "IN_STOCK" as AvailabilityStatus,
  ptrPrice: "",
  ptcPrice: "",
  isPublic: true,
};

export function AdminCatalogueModule({
  mode,
  profile,
  medicines,
  onRefresh,
  onUpdateRegulatorySettings,
}: AdminCatalogueModuleProps) {
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishNotes, setPublishNotes] = useState("");
  const [frequencyDays, setFrequencyDays] = useState(
    profile.stockUpdateFrequencyDays
  );
  const [isHospital, setIsHospital] = useState(profile.isHospitalPharmacy);
  const [enableHospitalPrice, setEnableHospitalPrice] = useState(
    profile.enableHospitalPriceDisclosure
  );
  const [pendingStatus, setPendingStatus] = useState<
    Record<string, AvailabilityStatus>
  >({});
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showHospitalPricing = isHospital && enableHospitalPrice;

  const filtered = medicines.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.medicineName.toLowerCase().includes(q) ||
      m.brandName.toLowerCase().includes(q) ||
      m.genericName.toLowerCase().includes(q) ||
      m.manufacturer.toLowerCase().includes(q)
    );
  });

  async function handleSaveMedicine(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const url = editingId
        ? `/api/admin/medicines/${editingId}`
        : "/api/admin/medicines";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ptrPrice: form.ptrPrice === "" ? null : Number(form.ptrPrice),
          ptcPrice: form.ptcPrice === "" ? null : Number(form.ptcPrice),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Save failed." });
        return;
      }

      setForm(EMPTY_FORM);
      setEditingId(null);
      setFeedback({
        type: "success",
        text: editingId
          ? "Medicine updated on public portal."
          : "Medicine added to catalogue.",
      });
      await onRefresh();
    } catch {
      setFeedback({ type: "error", text: "Network error saving medicine." });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublic(med: AdminMedicineDTO) {
    setFeedback(null);
    const res = await fetch(`/api/admin/medicines/${med.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublic: !med.isPublic }),
    });
    if (res.ok) {
      await onRefresh();
    }
  }

  async function handleDelete(med: AdminMedicineDTO) {
    if (
      !window.confirm(
        `Remove "${med.medicineName}" permanently from the public catalogue?`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/medicines/${med.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeedback({
        type: "success",
        text: `Removed "${med.medicineName}".`,
      });
      await onRefresh();
    }
  }

  async function handlePublishStock() {
    setPublishing(true);
    setFeedback(null);

    try {
      const updates = Object.entries(pendingStatus).map(
        ([id, availabilityStatus]) => ({
          id,
          availabilityStatus,
        })
      );

      const res = await fetch("/api/admin/stock/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          updates,
          notes: publishNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Publish failed." });
        return;
      }

      setPendingStatus({});
      setPublishNotes("");
      setFeedback({
        type: "success",
        text: `Stock disclosure published (${data.disclosure.totalMedicines} public listings recorded).`,
      });
      await onRefresh();
    } catch {
      setFeedback({ type: "error", text: "Network error publishing stock." });
    } finally {
      setPublishing(false);
    }
  }

  async function handleSaveStockRules() {
    setFeedback(null);
    await onUpdateRegulatorySettings({
      stockUpdateFrequencyDays: frequencyDays,
      isHospitalPharmacy: isHospital,
      enableHospitalPriceDisclosure: enableHospitalPrice,
    });
    setFeedback({
      type: "success",
      text: "Stock disclosure frequency and hospital pricing rules updated.",
    });
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-900"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {mode === "stock" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Publish Weekly Stock Availability Update
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Last published:{" "}
                <strong>{formatIndianDate(profile.lastStockPublishedAt)}</strong>{" "}
                {profile.lastStockUpdatedByName
                  ? `by ${profile.lastStockUpdatedByName}`
                  : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={handlePublishStock}
              disabled={publishing}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
            >
              {publishing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>
                {publishing ? "Publishing..." : "Publish Stock Update Now"}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Publish Note (Optional)
              </label>
              <input
                type="text"
                value={publishNotes}
                onChange={(e) => setPublishNotes(e.target.value)}
                placeholder="e.g., Weekly Monday stock review completed"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Required Update Frequency (Days)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={frequencyDays}
                  onChange={(e) => setFrequencyDays(Number(e.target.value) || 7)}
                  className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={handleSaveStockRules}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  Save Rule
                </button>
              </div>
            </div>

            <div className="space-y-2 rounded-xl bg-slate-50 border border-slate-200 p-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isHospital}
                  onChange={(e) => setIsHospital(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-700"
                />
                <span>Hospital-attached / inpatient pharmacy</span>
              </label>
              {isHospital && (
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableHospitalPrice}
                    onChange={(e) => setEnableHospitalPrice(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-700"
                  />
                  <span>Enable public PTR &amp; PTC price disclosure</span>
                </label>
              )}
            </div>
          </div>
        </div>
      )}

      {mode === "catalogue" && (
        <form
          onSubmit={handleSaveMedicine}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {editingId ? "Edit Medicine Listing" : "Add Medicine to Public Catalogue"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="text-xs font-semibold text-slate-600 hover:underline cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Medicine Name *
              </label>
              <input
                required
                value={form.medicineName}
                onChange={(e) =>
                  setForm({ ...form, medicineName: e.target.value })
                }
                placeholder="e.g. Dolo 650 Tablet"
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Brand Name
              </label>
              <input
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                placeholder="e.g. Dolo 650"
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Generic / Salt Name
              </label>
              <input
                value={form.genericName}
                onChange={(e) =>
                  setForm({ ...form, genericName: e.target.value })
                }
                placeholder="e.g. Paracetamol IP"
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Manufacturer
              </label>
              <input
                value={form.manufacturer}
                onChange={(e) =>
                  setForm({ ...form, manufacturer: e.target.value })
                }
                placeholder="e.g. Micro Labs Ltd"
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Strength
              </label>
              <input
                value={form.strength}
                onChange={(e) => setForm({ ...form, strength: e.target.value })}
                placeholder="e.g. 650 mg"
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Dosage Form
              </label>
              <input
                value={form.dosageForm}
                onChange={(e) =>
                  setForm({ ...form, dosageForm: e.target.value })
                }
                placeholder="Tablet / Syrup / Capsule"
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pack Size
              </label>
              <input
                value={form.packSize}
                onChange={(e) => setForm({ ...form, packSize: e.target.value })}
                placeholder="e.g. Strip of 15 Tablets"
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Availability Status
              </label>
              <select
                value={form.availabilityStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    availabilityStatus: e.target.value as AvailabilityStatus,
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="IN_STOCK">In Stock</option>
                <option value="LIMITED_AVAILABILITY">Limited Availability</option>
                <option value="CURRENTLY_UNAVAILABLE">
                  Currently Unavailable
                </option>
              </select>
            </div>

            {showHospitalPricing && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    PTR Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.ptrPrice}
                    onChange={(e) =>
                      setForm({ ...form, ptrPrice: e.target.value })
                    }
                    placeholder="0.00"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    PTC Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.ptcPrice}
                    onChange={(e) =>
                      setForm({ ...form, ptcPrice: e.target.value })
                    }
                    placeholder="0.00"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={(e) =>
                  setForm({ ...form, isPublic: e.target.checked })
                }
                className="rounded border-slate-300 text-emerald-700"
              />
              <span>Visible on public website</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Add Medicine"}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Catalogue Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900">
            {mode === "stock"
              ? `Update Stock Statuses (${filtered.length})`
              : `Medicine Catalogue (${filtered.length})`}
          </h3>
          <div className="relative w-full sm:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter catalogue..."
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-3 font-semibold">Medicine</th>
                <th className="py-2.5 px-3 font-semibold">Generic / Manufacturer</th>
                <th className="py-2.5 px-3 font-semibold">Pack / Strength</th>
                <th className="py-2.5 px-3 font-semibold">Availability</th>
                <th className="py-2.5 px-3 font-semibold">Public</th>
                {mode === "catalogue" && (
                  <th className="py-2.5 pl-3 font-semibold text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((med) => {
                const currentStatus =
                  pendingStatus[med.id] ?? med.availabilityStatus;
                return (
                  <tr key={med.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-slate-900">
                        {med.medicineName}
                      </p>
                      {med.brandName && (
                        <p className="text-xs text-slate-500">{med.brandName}</p>
                      )}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">
                        {med.genericName || "—"}
                      </p>
                      <p>{med.manufacturer || "—"}</p>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600">
                      <p>{[med.strength, med.dosageForm].filter(Boolean).join(" • ") || "—"}</p>
                      <p>{med.packSize || "—"}</p>
                    </td>
                    <td className="py-3 px-3">
                      {mode === "stock" ? (
                        <select
                          value={currentStatus}
                          onChange={(e) =>
                            setPendingStatus((prev) => ({
                              ...prev,
                              [med.id]: e.target.value as AvailabilityStatus,
                            }))
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        >
                          <option value="IN_STOCK">In Stock</option>
                          <option value="LIMITED_AVAILABILITY">
                            Limited Availability
                          </option>
                          <option value="CURRENTLY_UNAVAILABLE">
                            Currently Unavailable
                          </option>
                        </select>
                      ) : (
                        <span className="text-xs font-semibold text-slate-800">
                          {med.availabilityStatus.replaceAll("_", " ")}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => handleTogglePublic(med)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          med.isPublic
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {med.isPublic ? (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>Public</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>
                    </td>
                    {mode === "catalogue" && (
                      <td className="py-3 pl-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(med.id);
                            setForm({
                              medicineName: med.medicineName,
                              brandName: med.brandName,
                              genericName: med.genericName,
                              manufacturer: med.manufacturer,
                              strength: med.strength,
                              dosageForm: med.dosageForm,
                              packSize: med.packSize,
                              availabilityStatus: med.availabilityStatus,
                              ptrPrice: med.ptrPrice ?? "",
                              ptcPrice: med.ptcPrice ?? "",
                              isPublic: med.isPublic,
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(med)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={mode === "catalogue" ? 6 : 5}
                    className="py-8 text-center text-sm text-slate-500"
                  >
                    No medicines found in current mode.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
