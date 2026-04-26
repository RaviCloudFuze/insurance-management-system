"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { api, ApiError } from "@/lib/api";
import type { Claim, ClaimRequest, PageResponse, Policy } from "@/lib/types";

export default function NewClaimPage() {
  const router = useRouter();
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [form, setForm] = useState<ClaimRequest>({
    policyId: 0,
    amount: 0,
    description: "",
  });
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<PageResponse<Policy>>("/api/policies", { query: { status: "ACTIVE", size: 100 } })
      .then((r) => {
        setPolicies(r.content);
        if (r.content.length > 0) setForm((f) => ({ ...f, policyId: r.content[0].id }));
      })
      .catch((e) => setErr(e.message));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setLoading(true);
    try {
      const created = await api<Claim>("/api/claims", { method: "POST", body: form });
      router.push(`/claims/${created.id}`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Failed to file claim");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">File a claim</h1>
        <p className="text-sm text-muted mt-1">Submit a claim against an active policy. It will enter the pending queue.</p>
      </div>

      <Card>
        <form onSubmit={submit} className="space-y-4">
          <Select
            label="Policy"
            value={String(form.policyId)}
            onChange={(e) => setForm({ ...form, policyId: Number(e.target.value) })}
            options={policies.map((p) => ({
              value: String(p.id),
              label: `${p.policyNumber} · ${p.customerName} · ${p.type}`,
            }))}
          />
          <Input
            label="Amount ($)"
            type="number" min={0.01} step="0.01"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
            required
          />
          <label className="block">
            <span className="block text-xs uppercase tracking-wider text-muted mb-1.5">Description</span>
            <textarea
              rows={4} required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-surface/70 border border-border text-fg rounded-lg px-3 py-2 text-sm outline-none focus:border-accent/60"
            />
          </label>
          {err && <div className="text-sm text-danger border border-danger/30 bg-danger/10 rounded-lg px-3 py-2">{err}</div>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" loading={loading}>File claim</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
