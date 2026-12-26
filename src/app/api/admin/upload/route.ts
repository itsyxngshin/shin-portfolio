import crypto from "crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { db } from "@/db";
import { mediaAssets, mediaBlobs } from "@/db/schema";

const MAX_BYTES = Math.floor(3.5 * 1024 * 1024); // 3.5 MB (safe under Vercel's 4.5 MB limit)

const ALLOWED_MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "application/pdf": "pdf",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export async function POST(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const folder = String(formData.get("folder") || "general")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 40) || "general";
  const altText = String(formData.get("altText") || "").trim();

  if (!file) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const ext = ALLOWED_MIME_EXT[file.type];
  if (!ext) {
    return NextResponse.json(
      {
        error: `Unsupported file type (${file.type || "unknown"}). Allowed: JPG, PNG, WebP, GIF, AVIF, PDF, MP4, WebM.`,
      },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      {
        error:
          "File exceeds the 3.5 MB Neon upload limit. Compress the image (WebP/JPEG) and try again.",
      },
      { status: 413 }
    );
  }

  const fileKey = `${crypto.randomUUID()}.${ext}`;
  const url = `/api/media/${fileKey}`;

  const mediaType = file.type.startsWith("video/")
    ? "video"
    : file.type === "application/pdf"
      ? "document"
      : "image";

  const arrayBuffer = await file.arrayBuffer();
  const dataBase64 = Buffer.from(arrayBuffer).toString("base64");

  const [inserted] = await db
    .insert(mediaAssets)
    .values({
      fileName: file.name,
      fileKey,
      url,
      mediaType,
      mimeType: file.type,
      altText,
      folder,
      sizeBytes: file.size,
    })
    .returning({ id: mediaAssets.id });

  await db.insert(mediaBlobs).values({
    assetId: inserted.id,
    dataBase64,
  });

  await recordAuditLog({
    action: "upload",
    entityType: "media",
    entityId: inserted.id,
    entityLabel: file.name,
    summary: `Stored ${mediaType} (${Math.round(file.size / 1024)} KB) in Neon under "${folder}"`,
    metadata: { folder, mimeType: file.type, sizeBytes: file.size, url },
  });

  return NextResponse.json({
    id: inserted.id,
    url,
    mediaType,
    fileName: file.name,
  });
}