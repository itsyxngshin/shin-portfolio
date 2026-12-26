"use client";

import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bold,
  Code,
  Columns2,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  PenLine,
  Quote,
} from "lucide-react";
import type { MediaAssetItem } from "@/db/schema";
import { MediaPickerModal } from "@/components/admin/media-picker-modal";

interface MarkdownSplitEditorProps {
  name?: string;
  defaultValue?: string;
  mediaAssets: MediaAssetItem[];
}

type EditorMode = "write" | "split" | "preview";

export function MarkdownSplitEditor({
  name = "contentMd",
  defaultValue = "",
  mediaAssets,
}: MarkdownSplitEditorProps) {
  const [value, setValue] = useState(defaultValue);
  const [mode, setMode] = useState<EditorMode>("split");
  const [pickerOpen, setPickerOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;
  const estMinutes = Math.max(1, Math.ceil(wordCount / 200));

  function insertSnippet(before: string, after = "", fallback = "text") {
    const el = textareaRef.current;
    if (!el) {
      setValue((prev) => `${prev}${before}${fallback}${after}`);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallback;
    const next =
      value.slice(0, start) + before + selected + after + value.slice(end);
    setValue(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length + after.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  function handleInsertAsset(asset: MediaAssetItem) {
    const alt = asset.altText || asset.fileName.replace(/\.[^/.]+$/, "");
    insertSnippet(`\n![${alt}](${asset.url})\n`, "", "");
    setPickerOpen(false);
  }

  return (
    <div className="space-y-2.5 rounded-xl border border-border-subtle bg-surface/60 p-3.5">
      {/* Hidden input ensures form submission always sends the latest Markdown */}
      <input type="hidden" name={name} value={value} />

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle/70 pb-2.5">
        {/* Formatting Controls */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            title="Heading 2"
            onClick={() => insertSnippet("\n## ", "\n", "Section Heading")}
            className="cursor-pointer rounded-md border border-border-subtle bg-canvas p-1.5 text-ink-muted hover:border-brand-purple hover:text-ink"
          >
            <Heading2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Bold"
            onClick={() => insertSnippet("**", "**", "bold text")}
            className="cursor-pointer rounded-md border border-border-subtle bg-canvas p-1.5 text-ink-muted hover:border-brand-purple hover:text-ink"
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Italic"
            onClick={() => insertSnippet("*", "*", "italic text")}
            className="cursor-pointer rounded-md border border-border-subtle bg-canvas p-1.5 text-ink-muted hover:border-brand-purple hover:text-ink"
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Bullet List"
            onClick={() => insertSnippet("\n- ", "", "List item")}
            className="cursor-pointer rounded-md border border-border-subtle bg-canvas p-1.5 text-ink-muted hover:border-brand-purple hover:text-ink"
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Blockquote"
            onClick={() => insertSnippet("\n> ", "\n", "Key takeaway")}
            className="cursor-pointer rounded-md border border-border-subtle bg-canvas p-1.5 text-ink-muted hover:border-brand-purple hover:text-ink"
          >
            <Quote className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Code Block"
            onClick={() => insertSnippet("\n```ts\n", "\n```\n", "// code")}
            className="cursor-pointer rounded-md border border-border-subtle bg-canvas p-1.5 text-ink-muted hover:border-brand-purple hover:text-ink"
          >
            <Code className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Link"
            onClick={() => insertSnippet("[", "](https://)", "link label")}
            className="cursor-pointer rounded-md border border-border-subtle bg-canvas p-1.5 text-ink-muted hover:border-brand-purple hover:text-ink"
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Insert Image from Media Library"
            onClick={() => setPickerOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-goldenrod/50 bg-goldenrod-soft/60 px-2 py-1.5 font-mono text-[11px] font-bold text-goldenrod hover:bg-goldenrod-soft"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Insert Media</span>
          </button>
        </div>

        {/* Mode Switcher + Stats */}
        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[11px] text-ink-muted md:inline">
            {wordCount} words • ~{estMinutes} min
          </span>

          <div className="inline-flex rounded-lg border border-border-subtle bg-canvas p-0.5 font-mono text-[11px] font-bold">
            {(
              [
                { id: "write", label: "Write", icon: PenLine },
                { id: "split", label: "Split", icon: Columns2 },
                { id: "preview", label: "Preview", icon: Eye },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 transition ${
                  mode === id
                    ? "bg-brand-purple text-white"
                    : "text-ink-muted hover:text-ink"
                } ${id === "split" ? "hidden lg:inline-flex" : ""}`}
              >
                <Icon className="h-3 w-3" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Editor & Live Preview Panes */}
      <div
        className={`grid gap-4 ${
          mode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {(mode === "write" || mode === "split") && (
          <textarea
            ref={textareaRef}
            rows={15}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="## Architecture Overview&#10;&#10;Write your engineering note in Markdown..."
            className="min-h-[340px] w-full resize-y rounded-lg border border-border-subtle bg-canvas p-3.5 font-mono text-xs leading-relaxed text-ink focus:border-brand-purple focus:outline-none"
          />
        )}

        {(mode === "preview" || mode === "split") && (
          <div className="min-h-[340px] max-h-[540px] overflow-y-auto rounded-lg border border-border-subtle bg-canvas p-5">
            {value.trim() ? (
              <div className="font-body space-y-4 text-sm leading-7 text-ink/95 [&_a]:font-bold [&_a]:text-brand-purple [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-goldenrod [&_blockquote]:bg-goldenrod-soft/30 [&_blockquote]:px-3 [&_blockquote]:py-1.5 [&_blockquote]:italic [&_code]:rounded-sm [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-brand-purple [&_h2]:pt-3 [&_h2]:font-sans [&_h2]:text-xl [&_h2]:font-extrabold [&_h3]:pt-2 [&_h3]:font-sans [&_h3]:text-lg [&_h3]:font-bold [&_img]:rounded-lg [&_img]:border [&_img]:border-border-subtle [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-[#171326] [&_pre]:p-3.5 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-zinc-100 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {value}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="font-mono text-xs text-ink-muted">
                Live preview appears here as you type...
              </p>
            )}
          </div>
        )}
      </div>

      {pickerOpen && (
        <MediaPickerModal
          assets={mediaAssets}
          onSelect={handleInsertAsset}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}