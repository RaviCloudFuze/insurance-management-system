"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  FileClock,
  Sparkles,
} from "lucide-react";

const items = [
  { href: "/dashboard",  label: "Dashboard",  icon: LayoutDashboard },
  { href: "/customers",  label: "Customers",  icon: Users },
  { href: "/policies",   label: "Policies",   icon: ShieldCheck },
  { href: "/claims",     label: "Claims",     icon: FileClock },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden md:flex w-60 flex-col border-r border-border bg-surface/40 backdrop-blur-sm">
      <div className="flex items-center gap-2 px-5 py-5 border-b border-border">
        <div className="h-8 w-8 rounded-lg bg-accent/15 border border-accent/30 grid place-items-center">
          <Sparkles className="h-4 w-4 text-accent" />
        </div>
        <div>
          <div className="text-sm font-semibold">IMS</div>
          <div className="text-[11px] text-muted -mt-0.5">Insurance Platform</div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                active
                  ? "bg-accent/10 text-accent border border-accent/30"
                  : "text-fg/80 hover:bg-white/5 border border-transparent"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="px-5 py-4 border-t border-border text-[11px] text-muted">
        v0.1 · dev
      </div>
    </aside>
  );
}
