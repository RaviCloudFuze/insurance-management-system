"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { api, ApiError } from "@/lib/api";
import { saveSession } from "@/lib/auth";
import type { LoginResponse } from "@/lib/types";

const demos = [
  { role: "Admin",    email: "admin@ims.dev",    password: "Admin@123" },
  { role: "Agent",    email: "agent@ims.dev",    password: "Agent@123" },
  { role: "Customer", email: "customer@ims.dev", password: "Customer@123" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@ims.dev");
  const [password, setPassword] = useState("Admin@123");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const res = await api<LoginResponse>("/api/auth/login", {
        method: "POST",
        body: { email, password },
        auth: false,
      });
      saveSession(res);
      router.push("/dashboard");
    } catch (ex) {
      setErr(ex instanceof ApiError ? ex.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  function pick(d: typeof demos[number]) {
    setEmail(d.email);
    setPassword(d.password);
  }

  return (
    <main className="min-h-dvh grid place-items-center px-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="h-10 w-10 rounded-xl bg-accent/15 border border-accent/30 grid place-items-center">
            <ShieldCheck className="h-5 w-5 text-accent" />
          </div>
          <div className="text-lg font-semibold tracking-tight">
            Insurance Management System
          </div>
        </div>

        <Card glow>
          <div className="flex items-center gap-2 mb-1 text-accent">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs uppercase tracking-wider">Sign in</span>
          </div>
          <h1 className="text-xl font-semibold mb-5">Access the platform</h1>

          <form onSubmit={submit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {err && (
              <div className="text-sm text-danger border border-danger/30 bg-danger/10 rounded-lg px-3 py-2">
                {err}
              </div>
            )}
            <Button type="submit" className="w-full" loading={loading}>
              Sign in
            </Button>
          </form>

          <div className="mt-6 border-t border-border pt-4">
            <div className="text-[11px] uppercase tracking-wider text-muted mb-2">
              Demo credentials
            </div>
            <div className="grid grid-cols-3 gap-2">
              {demos.map((d) => (
                <button
                  key={d.role}
                  onClick={() => pick(d)}
                  type="button"
                  className="text-left rounded-lg border border-border hover:border-accent/40 bg-surface/60 px-3 py-2 transition-colors"
                >
                  <div className="text-xs text-accent">{d.role}</div>
                  <div className="text-[11px] text-muted truncate">{d.email}</div>
                </button>
              ))}
            </div>
          </div>
        </Card>

        <p className="text-center text-[11px] text-muted mt-6">
          Portfolio demo · built with Spring Boot + Next.js
        </p>
      </div>
    </main>
  );
}
