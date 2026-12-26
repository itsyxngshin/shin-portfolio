"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Images,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import type { MediaAssetItem, MediaGalleryItem } from "@/db/schema";
import { MediaPickerModal } from "@/components/admin/media-picker-modal";

interface PhotoEnsembleEditorProps {
  name?: string;
  folder: string;
  initialItems: MediaGalleryItem[];
  mediaAssets?: MediaAssetItem[];
}

export function PhotoEnsembleEditor({
  name = "mediaGallery",
  folder,
  initialItems,
  mediaAssets = [],
}: PhotoEnsembleEditorProps) {
  const router = useRouter();
  const [items, setItems] = useState<MediaGalleryItem[]>(initialItems || []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const visualAssets = mediaAssets.filter(
    (asset) => asset.mediaType !== "document"
  );

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadError(null);

    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", folder);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Upload failed");
        }

        setItems((prev) => [
          ...prev,
          {
            url: data.url,
            alt: file.name.replace(/\.[^/.]+$/, ""),
            type: data.mediaType === "video" ? "video" : "image",
            contextTag: "",
            caption: "",
          },
        ]);
      }

      // Refresh server data so newly uploaded files appear in the Media Library
      router.refresh();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function handlePickFromLibrary(asset: MediaAssetItem) {
    setItems((prev) => [
      ...prev,
      {
        url: asset.url,
        alt: asset.altText || asset.fileName.replace(/\.[^/.]+$/, ""),
        type: asset.mediaType === "video" ? "video" : "image",
        contextTag: asset.folder,
        caption: "",
      },
    ]);
    setPickerOpen(false);
  }

  function addManualFrame() {
    setItems((prev) => [
      ...prev,
      { url: "", alt: "", type: "image", contextTag: "", caption: "" },
    ]);
  }

  function updateItem(index: number, patch: Partial<MediaGalleryItem>) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function moveItem(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div className="space-y-3 rounded-xl border border-border-subtle bg-surface/60 p-4">
      <input type="hidden" name={name} value={JSON.stringify(items)} />

      {/* Header & Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <p className="font-mono text-xs font-bold tracking-wider text-ink uppercase">
            Supporting Photo Ensemble ({items.length})
          </p>
          <p className="font-body text-xs text-ink-muted">
            Upload files, pick from your Media Library, or paste URLs with
            context captions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-purple px-3 py-2 font-mono text-xs font-bold text-white transition hover:bg-brand-purple-hover">
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading..." : "Upload Files"}
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-goldenrod/50 bg-goldenrod-soft/60 px-3 py-2 font-mono text-xs font-bold text-goldenrod transition hover:bg-goldenrod-soft"
          >
            <Images className="h-3.5 w-3.5" />
            Pick from Library
          </button>

          <button
            type="button"
            onClick={addManualFrame}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-subtle bg-canvas px-3 py-2 font-mono text-xs font-bold text-ink transition hover:border-goldenrod"
          >
            <Plus className="h-3.5 w-3.5 text-goldenrod" />
            Add URL Slot
          </button>
        </div>
      </div>

      {uploadError && (
        <p className="rounded-lg border border-accent-coral/40 bg-accent-coral/10 px-3 py-2 font-mono text-xs text-accent-coral">
          {uploadError}
        </p>
      )}

      {/* Editable Frame List */}
      {items.length > 0 && (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="grid gap-3 rounded-lg border border-border-subtle bg-canvas p-3 sm:grid-cols-12"
            >
              {/* Thumbnail Preview + Reorder Controls */}
              <div className="sm:col-span-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-border-subtle bg-surface">
                  {item.url ? (
                    item.type === "video" ? (
                      <video
                        src={item.url}
                        className="h-full w-full object-cover"
                        muted
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.url}
                        alt={item.alt || `Frame ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    )
                  ) : (
                    <div className="flex h-full items-center justify-center font-mono text-[10px] font-bold text-ink-muted">
                      FRAME {String(idx + 1).padStart(2, "0")}
                    </div>
                  )}

                  <span className="absolute top-1.5 left-1.5 rounded-sm bg-black/70 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-1">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="cursor-pointer rounded-md border border-border-subtle p-1 text-ink-muted transition hover:border-brand-purple hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Move frame up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === items.length - 1}
                      className="cursor-pointer rounded-md border border-border-subtle p-1 text-ink-muted transition hover:border-brand-purple hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Move frame down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="cursor-pointer rounded-md border border-accent-coral/30 p-1 text-accent-coral transition hover:bg-accent-coral/10"
                    aria-label="Remove frame"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Metadata & Caption Fields */}
              <div className="space-y-2 sm:col-span-9">
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Image / Video URL (/images/... or https://...)"
                    value={item.url}
                    onChange={(e) => updateItem(idx, { url: e.target.value })}
                    className="rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-brand-purple focus:outline-none sm:col-span-2"
                  />
                  <select
                    value={item.type}
                    onChange={(e) =>
                      updateItem(idx, {
                        type: e.target.value === "video" ? "video" : "image",
                      })
                    }
                    className="rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-brand-purple focus:outline-none"
                  >
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </select>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Photo Title / Alt Text"
                    value={item.alt}
                    onChange={(e) => updateItem(idx, { alt: e.target.value })}
                    className="rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-brand-purple focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Context Tag (e.g. Field Test, Day 3 Plenary)"
                    value={item.contextTag || ""}
                    onChange={(e) =>
                      updateItem(idx, { contextTag: e.target.value })
                    }
                    className="rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-brand-purple focus:outline-none"
                  />
                </div>

                <textarea
                  rows={2}
                  placeholder="Context caption explaining what's happening in this photo..."
                  value={item.caption}
                  onChange={(e) => updateItem(idx, { caption: e.target.value })}
                  className="w-full rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 font-body text-xs text-ink focus:border-brand-purple focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reusable Media Library Picker Modal */}
      {pickerOpen && (
        <MediaPickerModal
          assets={visualAssets}
          onSelect={handlePickFromLibrary}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}