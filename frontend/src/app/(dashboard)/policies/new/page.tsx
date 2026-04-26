"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { api, ApiError } from "@/lib/api";
import type {
  Agent, Customer, PageResponse, Policy, PolicyRequest, PolicyStatus, PolicyType, QuoteResponse,
} from "@/lib/types";

export default function NewPolicyPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [form, setForm] = useState<PolicyRequest>({
    customerId: 0,
    agentId: null,
    type: "HEALTH",
    status: "ACTIVE",
    coverageAmount: 100000,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 10),
  });
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<PageResponse<Customer>>("/api/customers", { query: { size: 100 } })
      .then((r) => {
        setCustomers(r.content);
        if (r.content.length > 0) setForm((f) => ({ ...f, customerId: r.content[0].id }));
      })
      .catch((e) => setErr(e.message));
    api<Agent[]>("/api/users/agents").then(setAgents).catch(() => { /* role might not have access */ });
  }, []);

  async function runQuote() {
    const customer = customers.find((c) => c.id === form.customerId);
    try {
      const res = await api<QuoteResponse>("/api/policies/quote", {
        method: "POST",
        body: { type: form.type, coverageAmount: form.coverageAmount, dob: customer?.dob ?? null },
      });
      setQuote(res);
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setLoading(true);
    try {
      const created = await api<Policy>("/api/policies", {
        method: "POST",
        body: { ...form, agentId: form.agentId || null },
      });
      router.push(`/policies/${created.id}`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Failed to create policy");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">New policy</h1>
        <p className="text-sm text-muted mt-1">Premium is auto-calculated from type, coverage, and customer age.</p>
      </div>

      <Card>
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Customer"
            value={String(form.customerId)}
            onChange={(e) => setForm({ ...form, customerId: Number(e.target.value) })}
            options={customers.map((c) => ({ value: String(c.id), label: `${c.fullName} (${c.email})` }))}
          />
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
          <Input
            label="Coverage amount ($)"
            type="number" min={1} step="0.01"
            value={form.coverageAmount}
            onChange={(e) => setForm({ ...form, coverageAmount: Number(e.target.value) })}
          />
          <div className="flex items-end">
            <Button type="button" variant="outline" className="w-full" onClick={runQuote}>
              Get premium quote
            </Button>
          </div>
          <Input
            label="Start date" type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          />
          <Input
            label="End date" type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
          />

          {quote && (
            <div className="md:col-span-2 rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm">
              Estimated premium: <span className="text-accent font-semibold">${quote.premiumAmount.toLocaleString()}</span>
              <span className="text-muted"> · {quote.type} · coverage ${quote.coverageAmount.toLocaleString()}</span>
            </div>
          )}

          {err && <div className="md:col-span-2 text-sm text-danger border border-danger/30 bg-danger/10 rounded-lg px-3 py-2">{err}</div>}

          <div className="md:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" loading={loading}>Create policy</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
