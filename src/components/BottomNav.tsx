"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "Inici", icon: "🏠" },
  { href: "/temes", label: "Temes", icon: "📚" },
  { href: "/simulacre", label: "Simulacre", icon: "⏱️" },
  { href: "/estadistiques", label: "Progrés", icon: "📈" },
] as const;

export function BottomNav() {
  const path = usePathname() ?? "/";
  // Durant un quiz amaguem la navegació per evitar sortir per error i guanyar espai.
  if (path.startsWith("/quiz")) return null;
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <nav
      data-bottom-nav
      aria-label="Navegació principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:inset-y-0 md:left-0 md:right-auto md:w-24 md:border-r md:border-t-0 md:pb-0"
    >
      <ul className="mx-auto flex max-w-md justify-around px-2 py-2 md:h-full md:max-w-none md:flex-col md:justify-start md:gap-2 md:px-2 md:pt-6">
        {ITEMS.map((it) => (
          <li key={it.href} className="flex-1 md:flex-none">
            <Link
              href={it.href}
              aria-current={active(it.href) ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center rounded-2xl px-2 text-xs font-bold transition ${
                active(it.href) ? "bg-lav-200 text-lav-700" : "text-muted hover:bg-lav-100"
              }`}
            >
              <span aria-hidden className="text-xl leading-none">{it.icon}</span>
              <span className="mt-1">{it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
