"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    if (!mounted) {
        return <div className="h-10 w-10 rounded-full border border-border-subtle" />;
    }

    const isDark = resolvedTheme === "dark";

    return (
        <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-surface text-ink transition hover:border-goldenrod hover:text-goldenrod cursor-pointer"
        >
            {isDark ? <Sun className="h-5 w-5 text-goldenrod" /> : <Moon className="h-5 w-5 text-brand-purple" />}
        </button>
    );
}