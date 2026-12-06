"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dict } from "@/lib/i18n";

export default function AdminNav({ t }: { t: Dict["admin"] }) {
  const path = usePathname();
  const links = [
    { href: "/admin", label: t.dashboard, active: path === "/admin" },
    { href: "/admin/orders", label: t.orders, active: path.startsWith("/admin/orders") },
    { href: "/admin/products", label: t.products, active: path.startsWith("/admin/products") },
    { href: "/admin/categories", label: t.categories, active: path.startsWith("/admin/categories") },
  ];
  return (
    <nav className="no-scrollbar -mx-1 flex min-w-0 gap-2 overflow-x-auto px-1">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={l.active ? "page" : undefined}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${
            l.active ? "bg-leaf text-white" : "bg-black/5 text-ink/80 hover:bg-black/10"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
