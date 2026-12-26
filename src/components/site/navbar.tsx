import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

interface NavbarProps {
    monogram: string;
    availabilityText: string;
    isAvailable: boolean;
}

const navLinks = [
    { href: "/#about", label: "About & Services" },
    { href: "/#showcase", label: "Folder Showcase" },
    { href: "/features", label: "Features" },
    { href: "/#contact", label: "Contact" },
];

export function Navbar({
    monogram,
    availabilityText,
    isAvailable,
}: NavbarProps) {
    return (
        <header className="sticky top-4 z-50 mx-auto w-full max-w-6xl px-4 sm:px-6">
            <nav className="glass-panel flex items-center justify-between rounded-full px-4 py-2.5 sm:px-6">
                <Link
                    href="/"
                    className="font-sans text-lg font-extrabold tracking-tight text-ink"
                >
                    {monogram}
                    <span className="text-goldenrod">.</span>
                </Link>

                <ul className="hidden items-center gap-7 text-sm font-semibold text-ink-muted md:flex">
                    {navLinks.map((link) => (
                        <li key={link.href}>
                            <a
                                href={link.href}
                                className="transition-colors hover:text-brand-purple"
                            >
                                {link.label}
                            </a>
                        </li>
                    ))}
                </ul>

                <div className="flex items-center gap-2.5">
                    {isAvailable && (
                        <span className="hidden items-center gap-1.5 rounded-full bg-accent-mint/15 px-3 py-1 font-mono text-[11px] font-bold text-accent-mint sm:inline-flex">
                            <span className="h-2 w-2 rounded-full bg-accent-mint animate-pulse" />
                            {availabilityText}
                        </span>
                    )}
                    <ThemeToggle />
                </div>
            </nav>
        </header>
    );
}