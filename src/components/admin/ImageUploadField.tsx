"use client";

import { useState } from "react";
import { ImageIcon, Loader2, Trash2, Upload } from "lucide-react";

interface ImageUploadFieldProps {
  label: string;
  purpose: "pharmacist" | "store" | "logo";
  value: string;
  onChange: (url: string) => void;
  cloudinaryConfigured: boolean;
  helperText?: string;
}

export function ImageUploadField({
  label,
  purpose,
  value,
  onChange,
  cloudinaryConfigured,
  helperText,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("purpose", purpose);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }
      onChange(data.url);
    } catch {
      setError("Network error during upload.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-slate-700">{label}</label>
        <span className="text-[11px] text-slate-500">
          {cloudinaryConfigured
            ? "Storage: Cloudinary CDN"
            : "Storage: Local Server (/uploads)"}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={label}
            className="h-20 w-20 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
          />
        ) : (
          <div className="h-20 w-20 rounded-xl border border-dashed border-slate-300 bg-white flex items-center justify-center text-slate-400 shrink-0">
            <ImageIcon className="h-6 w-6" />
          </div>
        )}

        <div className="flex-1 space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer transition-colors">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? "Uploading..." : "Upload Image"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileSelect}
                disabled={uploading}
                className="sr-only"
              />
            </label>

            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {helperText && (
            <p className="text-[11px] text-slate-500">{helperText}</p>
          )}
          {!cloudinaryConfigured && (
            <p className="text-[11px] text-amber-800">
              Cloudinary env vars are not set; images save to local disk
              (`/public/uploads/`). Configure Cloudinary for cloud persistence.
            </p>
          )}
          {error && <p className="text-xs text-rose-700 font-medium">{error}</p>}
        </div>
      </div>
    </div>
  );
}
