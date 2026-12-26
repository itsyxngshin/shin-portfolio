"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { loginAction } from "@/app/admin/actions";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);

  return (
    <main className="bg-ambient-mesh flex min-h-screen items-center justify-center px-4 py-12">
      <form
        action={action}
        className="glass-panel w-full max-w-md space-y-5 rounded-2xl p-7"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-purple text-white">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-[11px] font-bold text-goldenrod uppercase">
              Portfolio CMS
            </p>
            <h1 className="font-sans text-xl font-extrabold text-ink">
              Admin Sign In
            </h1>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block font-mono text-xs font-bold text-ink-muted uppercase"
          >
            Admin Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoFocus
            placeholder="Enter ADMIN_PASSWORD"
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand-purple focus:outline-none"
          />
        </div>

        {state?.error && (
          <p className="rounded-lg border border-accent-coral/40 bg-accent-coral/10 px-3 py-2 font-mono text-xs font-bold text-accent-coral">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full cursor-pointer rounded-lg bg-brand-purple px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-purple-hover disabled:opacity-60"
        >
          {pending ? "Verifying..." : "Unlock CMS Dashboard"}
        </button>
      </form>
    </main>
  );
}