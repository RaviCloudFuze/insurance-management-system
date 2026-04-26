"use client";

import { LogOut, User as UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { clearSession, getCachedUser } from "@/lib/auth";
import type { Me } from "@/lib/types";

export function Topbar() {
  const router = useRouter();
  const [user, setUser] = useState<Me | null>(null);

  useEffect(() => {
    const cached = getCachedUser();
    if (cached) setUser(cached);
    api<Me>("/api/auth/me").then(setUser).catch(() => { /* handled by api */ });
  }, []);

  function logout() {
    clearSession();
    router.push("/login");
  }

  return (
    <header className="flex items-center justify-between h-14 px-6 border-b border-border bg-surface/40 backdrop-blur-sm">
      <div className="text-sm text-muted">
        Welcome back{user ? `, ${user.fullName.split(" ")[0]}` : ""}.
      </div>
      <div className="flex items-center gap-4">
        {user && (
          <div className="flex items-center gap-2 text-sm">
            <div className="h-7 w-7 rounded-full bg-accent/15 border border-accent/30 grid place-items-center">
              <UserIcon className="h-3.5 w-3.5 text-accent" />
            </div>
            <div className="leading-tight">
              <div className="text-fg/90">{user.fullName}</div>
              <div className="text-[11px] text-muted">{user.role}</div>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-fg transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      </div>
    </header>
  );
}
