import { Suspense } from "react";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/db";
import { auditLogs } from "@/db/schema";
import { AdminLoginForm } from "@/components/admin/login-form";
import { AuditLogTable } from "@/components/admin/audit-log-table";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata = {
  title: "Audit Logs | Portfolio CMS",
  robots: { index: false, follow: false },
};

async function AuditLogsGate() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return <AdminLoginForm />;
  }

  const logs = await db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(200);

  return (
    <div className="bg-ambient-mesh min-h-screen px-3 py-6 text-ink sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-xl px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-2 font-mono text-xs font-bold text-ink hover:border-brand-purple"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to CMS
            </Link>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-goldenrod" />
              <h1 className="font-sans text-lg font-extrabold sm:text-xl">
                CMS Audit Log
              </h1>
            </div>
          </div>

          <ThemeToggle />
        </header>

        <AuditLogTable logs={logs} />
      </div>
    </div>
  );
}

export default function AuditLogsPage() {
  return (
    <Suspense
      fallback={
        <main className="bg-ambient-mesh flex min-h-screen items-center justify-center p-8">
          <div className="glass-panel rounded-xl px-6 py-4 font-mono text-xs font-bold text-ink-muted">
            Loading audit trail...
          </div>
        </main>
      }
    >
      <AuditLogsGate />
    </Suspense>
  );
}