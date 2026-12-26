"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  FileText,
  Film,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import type { MediaAssetItem } from "@/db/schema";
import { deleteMediaAssetAction } from "@/app/admin/actions";

function formatBytes(bytes?: number | null) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MediaLibraryPanel({ assets }: { assets: MediaAssetItem[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [folderFilter, setFolderFilter] = useState("ALL");
  const [uploadFolder, setUploadFolder] = useState("general");
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const folders = useMemo(() => {
    const set = new Set(assets.map((a) => a.folder));
    return ["ALL", ...Array.from(set)];
  }, [assets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((a) => {
      const okFolder = folderFilter === "ALL" || a.folder === folderFilter;
      const okQuery =
        !q ||
        a.fileName.toLowerCase().includes(q) ||
        a.altText.toLowerCase().includes(q);
      return okFolder && okQuery;
    });
  }, [assets, folderFilter, query]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", uploadFolder);
        fd.append("altText", altText);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");
      }
      setAltText("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function handleCopy(asset: MediaAssetItem) {
    navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  return (
    <div className="space-y-6">
      {/* Upload Bar */}
      <div className="grid gap-3 rounded-xl border border-brand-purple/30 bg-surface/60 p-4 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-3">
          <label className="mb-1 block font-mono text-[11px] font-bold text-ink-muted uppercase">
            Target Folder
          </label>
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3 py-2 font-mono text-xs text-ink"
          >
            <option value="general">general</option>
            <option value="projects">projects</option>
            <option value="blog">blog</option>
            <option value="features">features</option>
            <option value="engagements">engagements</option>
            <option value="achievements">achievements</option>
            <option value="profile">profile</option>
          </select>
        </div>

        <div className="sm:col-span-6">
          <label className="mb-1 block font-mono text-[11px] font-bold text-ink-muted uppercase">
            Default Alt / Context Label (Optional)
          </label>
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="e.g., UN ESCAP Day 3 Ministerial Plenary"
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3 py-2 text-xs text-ink"
          />
        </div>

        <div className="sm:col-span-3">
          <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-purple px-4 py-2 font-mono text-xs font-bold text-white transition hover:bg-brand-purple-hover">
            <Upload className="h-4 w-4" />
            {uploading ? "Uploading..." : "Upload Assets"}
            <input
              type="file"
              accept="image/*,video/*,application/pdf"
              multiple
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-accent-coral/40 bg-accent-coral/10 px-4 py-2.5 font-mono text-xs text-accent-coral">
          {error}
        </p>
      )}

      {/* Search & Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter uploaded files..."
            className="w-full rounded-lg border border-border-subtle bg-canvas py-2 pr-3 pl-9 text-xs text-ink"
          />
        </div>

        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {folders.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFolderFilter(f)}
              className={`shrink-0 cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase ${
                folderFilter === f
                  ? "border-goldenrod bg-goldenrod text-zinc-950"
                  : "border-border-subtle bg-canvas text-ink-muted hover:text-ink"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Media Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-subtle p-10 text-center font-mono text-xs text-ink-muted">
          No assets in this folder yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((asset) => (
            <div
              key={asset.id}
              className="flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-canvas/80"
            >
              <div className="relative aspect-[4/3] bg-surface">
                {asset.mediaType === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.url}
                    alt={asset.altText || asset.fileName}
                    className="h-full w-full object-cover"
                  />
                ) : asset.mediaType === "video" ? (
                  <div className="flex h-full items-center justify-center text-brand-purple">
                    <Film className="h-9 w-9" />
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center text-goldenrod">
                    <FileText className="h-9 w-9" />
                  </div>
                )}
                <span className="absolute top-2 left-2 rounded-md bg-black/70 px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
                  {asset.folder}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-3">
                <div>
                  <p className="truncate font-mono text-xs font-bold text-ink">
                    {asset.fileName}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                    {asset.mediaType.toUpperCase()} • {formatBytes(asset.sizeBytes)}
                  </p>
                </div>

                <div className="flex items-center gap-2 border-t border-border-subtle/70 pt-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(asset)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-[11px] font-bold text-ink hover:border-brand-purple"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-accent-mint" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy URL
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await deleteMediaAssetAction(asset.id);
                      })
                    }
                    aria-label={`Delete ${asset.fileName}`}
                    className="cursor-pointer rounded-md border border-accent-coral/35 p-1.5 text-accent-coral hover:bg-accent-coral/10 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}