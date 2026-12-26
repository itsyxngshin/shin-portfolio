"use client";

import { useMemo, useState } from "react";
import { FileText, Film, Search, X } from "lucide-react";
import type { MediaAssetItem } from "@/db/schema";

interface MediaPickerModalProps {
  assets: MediaAssetItem[];
  onSelect: (asset: MediaAssetItem) => void;
  onClose: () => void;
}

export function MediaPickerModal({
  assets,
  onSelect,
  onClose,
}: MediaPickerModalProps) {
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState("ALL");

  const folders = useMemo(() => {
    const set = new Set(assets.map((a) => a.folder));
    return ["ALL", ...Array.from(set)];
  }, [assets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((a) => {
      const okFolder = folder === "ALL" || a.folder === folder;
      const okQuery =
        !q ||
        a.fileName.toLowerCase().includes(q) ||
        a.altText.toLowerCase().includes(q) ||
        a.folder.toLowerCase().includes(q);
      return okFolder && okQuery;
    });
  }, [assets, folder, query]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose from Media Library"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0d0a16]/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-subtle/70 px-5 py-3.5">
          <div>
            <p className="font-mono text-[11px] font-bold text-goldenrod uppercase">
              Media Library
            </p>
            <h3 className="font-sans text-lg font-extrabold text-ink">
              Select a Reusable Asset
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg border border-border-subtle bg-surface p-2 text-ink hover:border-goldenrod"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search + Folder Filter */}
        <div className="flex flex-wrap items-center gap-3 border-b border-border-subtle/70 bg-surface/50 px-5 py-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search filename or alt text..."
              className="w-full rounded-lg border border-border-subtle bg-canvas py-2 pr-3 pl-9 text-xs text-ink focus:border-brand-purple focus:outline-none"
            />
          </div>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {folders.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFolder(f)}
                className={`shrink-0 cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase ${
                  folder === f
                    ? "border-brand-purple bg-brand-purple text-white"
                    : "border-border-subtle bg-canvas text-ink-muted hover:text-ink"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3 md:grid-cols-4">
          {filtered.length === 0 ? (
            <p className="col-span-full py-12 text-center font-mono text-xs text-ink-muted">
              No uploaded assets found. Upload files in the Media Library tab first.
            </p>
          ) : (
            filtered.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => onSelect(asset)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-border-subtle bg-canvas text-left transition hover:border-brand-purple"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
                  {asset.mediaType === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.url}
                      alt={asset.altText || asset.fileName}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  ) : asset.mediaType === "video" ? (
                    <div className="flex h-full items-center justify-center text-brand-purple">
                      <Film className="h-8 w-8" />
                    </div>
                  ) : (
                    <div className="flex h-full items-center justify-center text-goldenrod">
                      <FileText className="h-8 w-8" />
                    </div>
                  )}
                  <span className="absolute top-2 left-2 rounded-md bg-black/65 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
                    {asset.folder}
                  </span>
                </div>
                <div className="p-2.5">
                  <p className="truncate font-mono text-[11px] font-bold text-ink">
                    {asset.fileName}
                  </p>
                  {asset.altText && (
                    <p className="truncate font-body text-[11px] text-ink-muted">
                      {asset.altText}
                    </p>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}