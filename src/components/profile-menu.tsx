"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/actions/auth";

type Props = { name: string; email: string; isAdmin: boolean };

export function ProfileMenu({ name, email, isAdmin }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const links = [
    { href: "/profile", label: "My profile" },
    { href: "/orders", label: "Order history" },
    { href: "/prescriptions", label: "Prescriptions" },
    { href: "/profile/password", label: "Change password" },
    ...(isAdmin ? [{ href: "/admin", label: "Admin panel" }] : []),
  ];

  return (
    <div ref={root} className="relative">
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-label={`Profile menu for ${name}`}
        onClick={() => setOpen(!open)}
        className="flex cursor-pointer items-center gap-2 rounded-full border border-white/60 bg-white py-1 pl-1 pr-3 hover:bg-teal-50"
      >
        <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-700 font-bold uppercase text-white">
          {name.charAt(0)}
        </span>
        <span className="max-w-32 truncate font-medium">{name}</span>
        <span aria-hidden="true" className="text-xs text-slate-500">▾</span>
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
            <p className="truncate font-semibold">{name}</p>
            <p className="truncate text-xs text-slate-500">{email}</p>
          </div>
          <nav aria-label="Account" className="py-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block px-4 py-2 hover:bg-teal-50">
                {link.label}
              </Link>
            ))}
          </nav>
          <form action={logout} className="border-t border-slate-100">
            <button className="w-full cursor-pointer px-4 py-3 text-left font-medium text-red-700 hover:bg-red-50">Log out</button>
          </form>
        </div>
      )}
    </div>
  );
}
