"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const EVENT = "quickmeds-toast";
const VISIBLE_MS = 3500;

export const showToast = (message: string) => window.dispatchEvent(new CustomEvent(EVENT, { detail: message }));

/** One popup for the whole site, so repeated clicks replace the message instead of stacking. */
export function Toaster() {
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null);

  useEffect(() => {
    let id = 0;
    const show = (event: Event) => setToast({ message: (event as CustomEvent<string>).detail, id: ++id });
    window.addEventListener(EVENT, show);
    return () => window.removeEventListener(EVENT, show);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    // The live region stays mounted so screen readers announce each new message.
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:left-auto sm:right-6">
      {toast && (
        <div key={toast.id} className="toast pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl bg-slate-900 p-4 text-sm text-white shadow-xl">
          <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-500 font-bold">✓</span>
          <span className="mr-auto">{toast.message}</span>
          <Link href="/cart" className="font-semibold whitespace-nowrap text-orange-300 hover:underline" onClick={() => setToast(null)}>View cart</Link>
          <button type="button" aria-label="Close" className="cursor-pointer text-lg text-slate-300 hover:text-white" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </div>
  );
}
