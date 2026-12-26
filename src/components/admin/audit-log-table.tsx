"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import type { AuditLogItem } from "@/db/schema";

const actionBadgeMap: Record<AuditLogItem["action"], string> = {
  create: "border-accent-mint/40 bg-accent-mint/12 text-accent-mint",
  update: "border-brand-purple/40 bg-brand-purple/12 text-brand-purple",
  delete: "border-accent-coral/40 bg-accent-coral/12 text-accent-coral",
  upload: "border-goldenrod/50 bg-goldenrod-soft/75 text-goldenrod",
  login: "border-accent-sky/40 bg-accent-sky/12 text-accent-sky",
  logout: "border-border-subtle bg-surface text-ink-muted",
  login_failed: "border-accent-coral/60 bg-accent-coral/20 text-accent-coral",
};

export function AuditLogTable({ logs }: { logs: AuditLogItem[] }) {
  const [query, setQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [entityFilter, setEntityFilter] = useState("ALL");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const entities = useMemo(() => {
    const set = new Set(logs.map((l) => l.entityType));
    return ["ALL", ...Array.from(set)];
  }, [logs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((log) => {
      const okAction = actionFilter === "ALL" || log.action === actionFilter;
      const okEntity = entityFilter === "ALL" || log.entityType === entityFilter;
      const okQuery =
        !q ||
        log.entityLabel.toLowerCase().includes(q) ||
        log.summary.toLowerCase().includes(q) ||
        log.ipAddress.toLowerCase().includes(q);
      return okAction && okEntity && okQuery;
    });
  }, [logs, actionFilter, entityFilter, query]);

  return (
    <div className="space-y-5">
      {/* Filters Bar */}
      <div className="glass-panel grid gap-3 rounded-xl p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search label, summary, or IP address..."
            className="w-full rounded-lg border border-border-subtle bg-canvas py-2 pr-3 pl-9 text-xs text-ink focus:border-brand-purple focus:outline-none"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="rounded-lg border border-border-subtle bg-canvas px-3 py-2 font-mono text-xs text-ink sm:col-span-3"
        >
          <option value="ALL">ALL ACTIONS</option>
          <option value="create">CREATE</option>
          <option value="update">UPDATE</option>
          <option value="delete">DELETE</option>
          <option value="upload">UPLOAD</option>
          <option value="login">LOGIN</option>
          <option value="logout">LOGOUT</option>
          <option value="login_failed">LOGIN FAILED</option>
        </select>

        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="rounded-lg border border-border-subtle bg-canvas px-3 py-2 font-mono text-xs text-ink uppercase sm:col-span-3"
        >
          {entities.map((ent) => (
            <option key={ent} value={ent}>
              {ent === "ALL" ? "ALL ENTITIES" : ent.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {/* Results Count */}
      <p className="font-mono text-xs text-ink-muted">
        Showing <span className="font-bold text-ink">{filtered.length}</span> of{" "}
        {logs.length} recorded events
      </p>

      {/* Desktop Table */}
      <div className="glass-panel hidden overflow-hidden rounded-2xl md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border-subtle bg-surface/70 font-mono text-[11px] font-bold text-ink-muted uppercase">
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Summary</th>
                <th className="px-4 py-3">IP</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/70">
              {filtered.map((log) => {
                const isOpen = expandedId === log.id;
                const hasMeta = Object.keys(log.metadata || {}).length > 0;
                const timeStr = new Date(log.createdAt).toLocaleString("en-PH", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });

                return (
                  <tr
                    key={log.id}
                    className="bg-canvas/50 transition hover:bg-surface/60"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-ink-muted">
                      {timeStr}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          actionBadgeMap[log.action]
                        }`}
                      >
                        {log.action.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-sans font-bold text-ink">
                        {log.entityLabel}
                      </p>
                      <p className="font-mono text-[10px] text-ink-muted uppercase">
                        {log.entityType}
                        {log.entityId ? ` #${log.entityId}` : ""}
                      </p>
                    </td>
                    <td className="max-w-md px-4 py-3 font-body text-ink-muted">
                      {log.summary}
                      {isOpen && (
                        <div className="mt-2 space-y-1.5 rounded-lg border border-border-subtle bg-surface p-2.5 font-mono text-[11px] text-ink">
                          <p className="text-ink-muted">
                            UA: {log.userAgent}
                          </p>
                          {hasMeta && (
                            <pre className="overflow-x-auto text-[11px] text-brand-purple">
                              {JSON.stringify(log.metadata, null, 2)}
                            </pre>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-ink-muted">
                      {log.ipAddress}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : log.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border-subtle bg-canvas px-2 py-1 font-mono text-[11px] font-bold text-ink hover:border-goldenrod"
                      >
                        {isOpen ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center font-mono text-xs text-ink-muted"
                  >
                    No audit events match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.map((log) => (
          <div
            key={log.id}
            className="glass-panel space-y-2 rounded-xl p-4 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                  actionBadgeMap[log.action]
                }`}
              >
                {log.action.replace("_", " ")}
              </span>
              <span className="font-mono text-[11px] text-ink-muted">
                {new Date(log.createdAt).toLocaleString("en-PH", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <p className="font-sans text-sm font-extrabold text-ink">
              {log.entityLabel}
            </p>
            <p className="font-body text-ink-muted">{log.summary}</p>
            <div className="flex items-center justify-between border-t border-border-subtle/70 pt-2 font-mono text-[10px] text-ink-muted">
              <span className="uppercase">
                {log.entityType}
                {log.entityId ? ` #${log.entityId}` : ""}
              </span>
              <span>IP: {log.ipAddress}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}