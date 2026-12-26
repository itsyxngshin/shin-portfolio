import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/db";
import { mediaAssets } from "@/db/schema";
import { recordAuditLog } from "@/lib/audit"; 

export async function POST(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      {
        error:
          "BLOB_READ_WRITE_TOKEN is not configured yet. Connect Vercel Blob Storage or paste an external/public image URL instead.",
      },
      { status: 503 }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const folder = String(formData.get("folder") || "general");
  const altText = String(formData.get("altText") || "");

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const pathname = `portfolio/${folder}/${Date.now()}-${safeName}`;

  const blob = await put(pathname, file, { access: "public" });

  const mediaType = file.type.startsWith("video/")
    ? "video"
    : file.type === "application/pdf"
      ? "document"
      : "image";

  await db.insert(mediaAssets).values({
    fileName: file.name,
    fileKey: blob.pathname,
    url: blob.url,
    mediaType,
    mimeType: file.type || "application/octet-stream",
    altText,
    folder,
    sizeBytes: file.size,
  });

  const [inserted] = await db
    .insert(mediaAssets)
    .values({
        fileName: file.name,
        fileKey: blob.pathname,
        url: blob.url,
        mediaType,
        mimeType: file.type || "application/octet-stream",
        altText,
        folder,
        sizeBytes: file.size,
    })
    .returning({ id: mediaAssets.id });

    await recordAuditLog({
    action: "upload",
    entityType: "media",
    entityId: inserted?.id,
    entityLabel: file.name,
    summary: `Uploaded ${mediaType} asset to folder "${folder}"`,
    metadata: { folder, mimeType: file.type, sizeBytes: file.size, url: blob.url },
    });

  return NextResponse.json({
    url: blob.url,
    mediaType,
    fileName: file.name,
  });
}