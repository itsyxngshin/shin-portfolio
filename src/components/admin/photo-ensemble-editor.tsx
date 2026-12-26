"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import type { MediaGalleryItem } from "@/db/schema";

interface PhotoEnsembleEditorProps {
  name?: string;
  folder: string;
  initialItems: MediaGalleryItem[];
}

export function PhotoEnsembleEditor({
  name = "mediaGallery",
  folder,
  initialItems,
}: PhotoEnsembleEditorProps) {
  const [items, setItems] = useState<MediaGalleryItem[]>(initialItems || []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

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
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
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

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs font-bold text-ink uppercase">
            Supporting Photo Ensemble ({items.length})
          </p>
          <p className="font-body text-xs text-ink-muted">
            Upload photos/videos or paste URLs with captions for context.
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

      {items.length > 0 && (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="grid gap-3 rounded-lg border border-border-subtle bg-canvas p-3 sm:grid-cols-12"
            >
              {/* Thumbnail Preview */}
              <div className="sm:col-span-3">
                <div className="aspect-[4/3] overflow-hidden rounded-md border border-border-subtle bg-surface">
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
                        alt={item.alt || "Preview"}
                        className="h-full w-full object-cover"
                      />
                    )
                  ) : (
                    <div className="flex h-full items-center justify-center font-mono text-[10px] text-ink-muted">
                      FRAME {idx + 1}
                    </div>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between gap-1">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="rounded-md border border-border-subtle p-1 text-ink-muted hover:text-ink disabled:opacity-40"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === items.length - 1}
                      className="rounded-md border border-border-subtle p-1 text-ink-muted hover:text-ink disabled:opacity-40"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="rounded-md border border-accent-coral/30 p-1 text-accent-coral hover:bg-accent-coral/10"
                    aria-label="Remove frame"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Fields */}
              <div className="space-y-2 sm:col-span-9">
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Image / Video URL (/images/... or https://...)"
                    value={item.url}
                    onChange={(e) => updateItem(idx, { url: e.target.value })}
                    className="rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-xs text-ink sm:col-span-2"
                  />
                  <select
                    value={item.type}
                    onChange={(e) =>
                      updateItem(idx, {
                        type: e.target.value === "video" ? "video" : "image",
                      })
                    }
                    className="rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-xs text-ink"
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
                    className="rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-ink"
                  />
                  <input
                    type="text"
                    placeholder="Context Tag (e.g. Field Test, Plenary)"
                    value={item.contextTag || ""}
                    onChange={(e) =>
                      updateItem(idx, { contextTag: e.target.value })
                    }
                    className="rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-xs text-ink"
                  />
                </div>

                <textarea
                  rows={2}
                  placeholder="Context caption explaining what's happening in this photo..."
                  value={item.caption}
                  onChange={(e) => updateItem(idx, { caption: e.target.value })}
                  className="w-full rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 font-body text-xs text-ink"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}