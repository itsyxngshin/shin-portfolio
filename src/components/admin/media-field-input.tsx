"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Images, Upload, X } from "lucide-react";
import type { MediaAssetItem } from "@/db/schema";
import { MediaPickerModal } from "@/components/admin/media-picker-modal";

interface MediaFieldInputProps {
  name: string;
  label: string;
  folder: string;
  defaultValue?: string | null;
  accept?: string;
  placeholder?: string;
  filterType?: "visual" | "document" | "all";
  mediaAssets?: MediaAssetItem[];
}

export function MediaFieldInput({
  name,
  label,
  folder,
  defaultValue = "",
  accept = "image/*,video/*",
  placeholder = "/images/photo.jpg or uploaded Blob URL",
  filterType = "visual",
  mediaAssets = [],
}: MediaFieldInputProps) {
  const router = useRouter();
  const [url, setUrl] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const filteredAssets = mediaAssets.filter((asset) => {
    if (filterType === "visual") return asset.mediaType !== "document";
    if (filterType === "document") return asset.mediaType === "document";
    return true;
  });

  const isVideo = /\.(mp4|webm|mov)(\?|$)/i.test(url);
  const isPdf = /\.pdf(\?|$)/i.test(url) || filterType === "document";

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      fd.append("altText", label);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setUrl(data.url);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-border-subtle bg-surface/50 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="font-mono text-[11px] font-bold tracking-wider text-ink-muted uppercase">
          {label}
        </label>

        <div className="flex flex-wrap gap-1.5">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-brand-purple px-2.5 py-1.5 font-mono text-[11px] font-bold text-white transition hover:bg-brand-purple-hover">
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading..." : "Upload"}
            <input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-goldenrod/50 bg-goldenrod-soft/60 px-2.5 py-1.5 font-mono text-[11px] font-bold text-goldenrod transition hover:bg-goldenrod-soft"
          >
            <Images className="h-3.5 w-3.5" />
            Library
          </button>

          {url && (
            <button
              type="button"
              onClick={() => setUrl("")}
              aria-label={`Clear ${label}`}
              className="inline-flex cursor-pointer items-center rounded-md border border-accent-coral/35 px-2 py-1.5 text-accent-coral hover:bg-accent-coral/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Preview + Editable URL Input */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {url && (
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-canvas">
            {isPdf ? (
              <div className="flex h-full w-full items-center justify-center text-goldenrod">
                <FileText className="h-7 w-7" />
              </div>
            ) : isVideo ? (
              <video
                src={url}
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={url}
                alt={label}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        )}

        <input
          type="text"
          name={name}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-border-subtle bg-canvas px-3 py-2 font-mono text-xs text-ink focus:border-brand-purple focus:outline-none"
        />
      </div>

      {error && (
        <p className="rounded-md border border-accent-coral/40 bg-accent-coral/10 px-2.5 py-1.5 font-mono text-[11px] text-accent-coral">
          {error}
        </p>
      )}

      {pickerOpen && (
        <MediaPickerModal
          assets={filteredAssets}
          onSelect={(asset) => {
            setUrl(asset.url);
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}