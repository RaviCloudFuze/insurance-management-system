"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { api, ApiError } from "@/lib/api";
import type {
  Agent, Policy, PolicyRequest, PolicyStatus, PolicyType,
} from "@/lib/types";

export default function PolicyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [form, setForm] = useState<PolicyRequest | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const p = await api<Policy>(`/api/policies/${id}`);
        setPolicy(p);
        setForm({
          customerId: p.customerId,
          agentId: p.agentId ?? null,
          type: p.type,
          status: p.status,
          coverageAmount: p.coverageAmount,
          startDate: p.startDate,
          endDate: p.endDate,
        });
        api<Agent[]>("/api/users/agents").then(setAgents).catch(() => {});
      } catch (e) {
        setErr((e as Error).message);
      }
    })();
  }, [id]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setErr(null); setLoading(true);
    try {
      const updated = await api<Policy>(`/api/policies/${id}`, {
        method: "PUT",
        body: { ...form, agentId: form.agentId || null },
      });
      setPolicy(updated);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this policy? Linked claims will also be removed.")) return;
    setDeleting(true);
    try {
      await api(`/api/policies/${id}`, { method: "DELETE" });
      router.push("/policies");
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Delete failed");
      setDeleting(false);
    }
  }

  if (err && !policy) return <div className="text-danger">{err}</div>;
  if (!policy || !form) return <div className="text-muted">Loading…</div>;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold font-mono text-accent">{policy.policyNumber}</h1>
          <p className="text-sm text-muted mt-1">
            {policy.customerName} · premium <span className="text-fg">${policy.premiumAmount.toLocaleString()}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge tone={policy.status === "ACTIVE" ? "success" : policy.status === "EXPIRED" ? "warn" : "danger"}>
            {policy.status}
          </Badge>
          <Button variant="danger" onClick={remove} loading={deleting}>Delete</Button>
        </div>
      </div>

      <Card>
        <CardHeader title="Edit policy" subtitle="Premium recalculates on save" />
        <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Agent"
            value={String(form.agentId ?? "")}
            onChange={(e) => setForm({ ...form, agentId: e.target.value ? Number(e.target.value) : null })}
            options={[
              { value: "", label: "— unassigned —" },
              ...agents.map((a) => ({ value: String(a.id), label: a.fullName })),
            ]}
          />
          <Select
            label="Type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as PolicyType })}
            options={[
              { value: "HEALTH",  label: "Health" },
              { value: "VEHICLE", label: "Vehicle" },
              { value: "LIFE",    label: "Life" },
            ]}
          />
          <Select
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as PolicyStatus })}
            options={[
              { value: "ACTIVE",    label: "Active" },
              { value: "EXPIRED",   label: "Expired" },
              { value: "CANCELLED", label: "Cancelled" },
            ]}
          />
          <Input label="Coverage amount ($)" type="number" min={1} step="0.01"
                 value={form.coverageAmount}
                 onChange={(e) => setForm({ ...form, coverageAmount: Number(e.target.value) })} />
          <Input label="Start date" type="date" value={form.startDate}
                 onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          <Input label="End date" type="date" value={form.endDate}
                 onChange={(e) => setForm({ ...form, endDate: e.target.value })} />

          {err && <div className="md:col-span-2 text-sm text-danger border border-danger/30 bg-danger/10 rounded-lg px-3 py-2">{err}</div>}

          <div className="md:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="submit" loading={loading}>Save changes</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
