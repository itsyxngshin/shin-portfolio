"use client";

import { useState, type ReactNode } from "react";

export type FolderAccent = "purple" | "goldenrod" | "mint" | "coral";

export interface FolderTabItem {
    id: string;
    index: string;
    label: string;
    accent: FolderAccent;
    icon?: ReactNode;
    content: ReactNode;
}

const accentStyles: Record<
    FolderAccent,
    { bar: string; dot: string; text: string }
> = {
    purple: {
        bar: "bg-brand-purple",
        dot: "bg-brand-purple",
        text: "text-brand-purple",
    },
    goldenrod: {
        bar: "bg-goldenrod",
        dot: "bg-goldenrod",
        text: "text-goldenrod",
    },
    mint: {
        bar: "bg-accent-mint",
        dot: "bg-accent-mint",
        text: "text-accent-mint",
    },
    coral: {
        bar: "bg-accent-coral",
        dot: "bg-accent-coral",
        text: "text-accent-coral",
    },
};

export function FolderTabs({ tabs }: { tabs: FolderTabItem[] }) {
    const [activeId, setActiveId] = useState(tabs[0]?.id ?? "");
    const activeTab = tabs.find((tab) => tab.id === activeId) ?? tabs[0];

    if (!activeTab) return null;

    return (
        <section className="w-full max-w-4xl">
            {/* Folder Tab Row */}
            <div
                role="tablist"
                aria-label="Portfolio sections"
                className="flex items-end gap-1.5 overflow-x-auto px-3 pt-2 sm:px-5"
            >
                {tabs.map((tab) => {
                    const isActive = tab.id === activeTab.id;
                    const colors = accentStyles[tab.accent];

                    return (
                        <button
                            key={tab.id}
                            role="tab"
                            type="button"
                            aria-selected={isActive}
                            aria-controls={`panel-${tab.id}`}
                            id={`tab-${tab.id}`}
                            onClick={() => setActiveId(tab.id)}
                            className={`group relative flex shrink-0 cursor-pointer items-center gap-2.5 overflow-hidden rounded-t-2xl px-4 py-3 text-left transition-all duration-200 sm:px-5 ${isActive
                                ? "glass-panel z-20 -mb-px translate-y-0 border-b-0 pb-3.5 text-ink"
                                : "glass-tab-inactive z-10 translate-y-1 text-ink-muted opacity-85 hover:translate-y-0 hover:opacity-100"
                                }`}
                        >
                            {/* Color-coded folder label strip along the top edge */}
                            <span
                                className={`absolute inset-x-0 top-0 h-1 transition-opacity ${colors.bar
                                    } ${isActive ? "opacity-100" : "opacity-50 group-hover:opacity-90"}`}
                            />

                            {/* Tiny folder index sticker */}
                            <span
                                className={`font-mono text-[11px] font-bold tracking-wider ${isActive ? colors.text : "text-ink-muted"
                                    }`}
                            >
                                {tab.index}
                            </span>

                            {tab.icon && (
                                <span className={isActive ? colors.text : "text-ink-muted"}>
                                    {tab.icon}
                                </span>
                            )}

                            <span className="text-sm font-bold tracking-tight sm:text-base">
                                {tab.label}
                            </span>

                            {/* Active status dot */}
                            {isActive && (
                                <span className={`ml-1 h-2 w-2 rounded-full ${colors.dot}`} />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Main Frosted-Glass Folder Body */}
            <div
                role="tabpanel"
                id={`panel-${activeTab.id}`}
                aria-labelledby={`tab-${activeTab.id}`}
                className="glass-panel relative z-10 rounded-3xl p-6 sm:p-8"
            >
                {/* Subtle folder header strip inside the panel */}
                <div className="mb-6 flex items-center justify-between border-b border-border-subtle/70 pb-3">
                    <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
                        <span
                            className={`h-2.5 w-2.5 rounded-full ${accentStyles[activeTab.accent].dot}`}
                        />
                        <span>
                            ~/portfolio/{activeTab.id}
                        </span>
                    </div>
                    <span className="rounded-full bg-goldenrod-soft px-2.5 py-0.5 font-mono text-[11px] font-bold text-goldenrod">
                        FILE {activeTab.index}
                    </span>
                </div>

                {/* Folder Content */}
                <div className="font-body">{activeTab.content}</div>
            </div>
        </section>
    );
}