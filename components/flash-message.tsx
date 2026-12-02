"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

// Server actions report problems by redirecting to `?error=...`.
// This shows that message on every page instead of silently dropping it.
export function FlashMessage() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const error = params.get("error");
  const [visible, setVisible] = useState(Boolean(error));

  useEffect(() => { setVisible(Boolean(error)); }, [error]);

  if (!error || !visible) return null;

  function dismiss() {
    setVisible(false);
    const next = new URLSearchParams(params.toString());
    next.delete("error");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div role="alert" className="fixed inset-x-3 top-3 z-50 mx-auto flex max-w-lg items-start gap-3 rounded-xl border border-red-200 bg-white p-4 shadow-lg shadow-red-900/10 animate-in sm:inset-x-auto sm:right-5 sm:top-5">
      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-red-100 text-sm font-bold text-red-700">!</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900">Action could not be completed</p>
        <p className="mt-0.5 break-words text-sm text-slate-600">{error}</p>
      </div>
      <button type="button" onClick={dismiss} aria-label="Dismiss message" className="btn-ghost -m-1 rounded-md p-1 text-slate-400 hover:text-slate-700">✕</button>
    </div>
  );
}
