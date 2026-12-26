import Image from "next/image";
import { ImageIcon, PlayCircle } from "lucide-react";

interface MediaFrameProps {
    src?: string | null;
    alt: string;
    mediaType?: "image" | "video" | "document";
    aspectClassName?: string;
    className?: string;
    priority?: boolean;
    placeholderLabel?: string;
}

export function MediaFrame({
    src,
    alt,
    mediaType = "image",
    aspectClassName = "aspect-video",
    className = "",
    priority = false,
    placeholderLabel = "Media slot — upload in /admin",
}: MediaFrameProps) {
    return (
        <div
            className={`relative overflow-hidden rounded-2xl border border-border-subtle/80 bg-surface ${aspectClassName} ${className}`}
        >
            {src && mediaType === "video" ? (
                <video
                    src={src}
                    aria-label={alt}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                />
            ) : src ? (
                <Image
                    src={src}
                    alt={alt}
                    fill
                    priority={priority}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
            ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-purple/15 via-goldenrod/15 to-accent-mint/15 p-4 text-center">
                    {mediaType === "video" ? (
                        <PlayCircle className="h-8 w-8 text-brand-purple/70" />
                    ) : (
                        <ImageIcon className="h-8 w-8 text-brand-purple/70" />
                    )}
                    <span className="font-mono text-[11px] font-bold tracking-wide text-ink-muted">
                        {placeholderLabel}
                    </span>
                </div>
            )}
        </div>
    );
}