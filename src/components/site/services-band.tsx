import {
    Code2,
    Database,
    Layout,
    Server,
    Smartphone,
    Sparkles,
    CheckCircle2,
    type LucideIcon,
} from "lucide-react";
import type { ServiceItem, SiteProfile } from "@/db/schema";

const iconRegistry: Record<string, LucideIcon> = {
    code: Code2,
    layout: Layout,
    server: Server,
    database: Database,
    smartphone: Smartphone,
    sparkles: Sparkles,
};

const cardAccentStyles = {
    purple: {
        topBar: "bg-brand-purple",
        iconBg: "bg-brand-purple/20 text-purple-300",
        check: "text-purple-300",
    },
    goldenrod: {
        topBar: "bg-goldenrod",
        iconBg: "bg-goldenrod/20 text-amber-300",
        check: "text-amber-300",
    },
    mint: {
        topBar: "bg-accent-mint",
        iconBg: "bg-accent-mint/20 text-emerald-300",
        check: "text-emerald-300",
    },
    coral: {
        topBar: "bg-accent-coral",
        iconBg: "bg-accent-coral/20 text-rose-300",
        check: "text-rose-300",
    },
    sky: {
        topBar: "bg-accent-sky",
        iconBg: "bg-accent-sky/20 text-sky-300",
        check: "text-sky-300",
    },
};

interface ServicesBandProps {
    profile: SiteProfile;
    services: ServiceItem[];
}

export function ServicesBand({ profile, services }: ServicesBandProps) {
    return (
        <section
            id="about"
            className="relative overflow-hidden border-y border-white/10 bg-[#171326] py-20 text-zinc-100"
        >
            {/* Subtle Ambient Glows Inside the Dark Band */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-brand-purple/25 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-goldenrod/20 blur-3xl"
            />

            <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
                {/* About Me Header */}
                <div className="mx-auto max-w-3xl text-center">
                    <span className="font-mono text-xs font-bold tracking-widest text-goldenrod uppercase">
                        00 // About Me
                    </span>
                    <h2 className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                        Engineering with Curiosity & Craft
                    </h2>
                    <p className="font-body mt-4 text-base leading-relaxed text-zinc-300 sm:text-lg">
                        {profile.aboutSummary}
                    </p>
                </div>

                {/* Highlight Metrics Row */}
                {profile.metrics.length > 0 && (
                    <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-4 border-y border-white/10 py-6 text-center">
                        {profile.metrics.map((metric) => (
                            <div key={metric.label} className="space-y-1">
                                <p className="font-sans text-3xl font-extrabold text-goldenrod sm:text-4xl">
                                    {metric.value}
                                </p>
                                <p className="font-mono text-[11px] font-bold tracking-wide text-zinc-400 uppercase sm:text-xs">
                                    {metric.label}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Services Grid */}
                <div className="mt-16">
                    <div className="mb-8 text-center">
                        <h3 className="font-sans text-2xl font-extrabold text-white sm:text-3xl">
                            Services I Offer
                        </h3>
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        {services.map((service) => {
                            const Icon = iconRegistry[service.iconName] ?? Code2;
                            const style = cardAccentStyles[service.accent];

                            return (
                                <article
                                    key={service.id}
                                    className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/12 bg-white/[0.06] p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.09]"
                                >
                                    <span
                                        className={`absolute inset-x-0 top-0 h-1.5 ${style.topBar}`}
                                    />

                                    <div
                                        className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${style.iconBg}`}
                                    >
                                        <Icon className="h-6 w-6" />
                                    </div>

                                    <h4 className="font-sans text-xl font-extrabold text-white">
                                        {service.title}
                                    </h4>
                                    <p className="font-body mt-2.5 text-sm leading-relaxed text-zinc-300">
                                        {service.description}
                                    </p>

                                    {service.features.length > 0 && (
                                        <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
                                            {service.features.map((feat) => (
                                                <li
                                                    key={feat}
                                                    className="flex items-center gap-2 font-mono text-xs text-zinc-200"
                                                >
                                                    <CheckCircle2
                                                        className={`h-3.5 w-3.5 shrink-0 ${style.check}`}
                                                    />
                                                    <span>{feat}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}