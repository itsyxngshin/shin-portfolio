import { headers } from "next/headers";
import { db } from "@/db";
import { auditLogs } from "@/db/schema";

export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "upload"
  | "login"
  | "logout"
  | "login_failed";

interface RecordAuditInput {
  action: AuditAction;
  entityType:
    | "auth"
    | "profile"
    | "project"
    | "post"
    | "feature"
    | "engagement"
    | "achievement"
    | "affiliation"
    | "media";
  entityId?: string | number | null;
  entityLabel: string;
  summary: string;
  metadata?: Record<string, unknown>;
}

export async function recordAuditLog(input: RecordAuditInput) {
  try {
    const hdrs = await headers();
    const forwardedFor = hdrs.get("x-forwarded-for");
    const ipAddress =
      forwardedFor?.split(",")[0]?.trim() ||
      hdrs.get("x-real-ip") ||
      "local";
    const userAgent = (hdrs.get("user-agent") || "unknown").slice(0, 220);

    await db.insert(auditLogs).values({
      action: input.action,
      entityType: input.entityType,
      entityId:
        input.entityId !== undefined && input.entityId !== null
          ? String(input.entityId)
          : null,
      entityLabel: input.entityLabel,
      summary: input.summary,
      metadata: input.metadata ?? {},
      ipAddress,
      userAgent,
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}