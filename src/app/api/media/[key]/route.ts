import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { mediaAssets, mediaBlobs } from "@/db/schema";

export async function GET(
  _req: Request,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;

  if (!key || !/^[a-zA-Z0-9._-]+$/.test(key)) {
    return new NextResponse("Invalid media key", { status: 400 });
  }

  const [row] = await db
    .select({
      fileName: mediaAssets.fileName,
      mimeType: mediaAssets.mimeType,
      dataBase64: mediaBlobs.dataBase64,
    })
    .from(mediaAssets)
    .innerJoin(mediaBlobs, eq(mediaBlobs.assetId, mediaAssets.id))
    .where(eq(mediaAssets.fileKey, key))
    .limit(1);

  if (!row) {
    return new NextResponse("Not found", { status: 404 });
  }

  const bytes = new Uint8Array(Buffer.from(row.dataBase64, "base64"));

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": row.mimeType,
      "Content-Length": String(bytes.byteLength),
      "Content-Disposition": `inline; filename="${row.fileName.replace(/"/g, "")}"`,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
    },
  });
}