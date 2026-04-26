"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";
import { api, ApiError } from "@/lib/api";
import type { Customer, CustomerRequest, PageResponse, Policy } from "@/lib/types";

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [form, setForm] = useState<CustomerRequest | null>(null);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const c = await api<Customer>(`/api/customers/${id}`);
        setForm({
          fullName: c.fullName, email: c.email, phone: c.phone ?? "",
          address: c.address ?? "", dob: c.dob ?? "",
        });
        const p = await api<PageResponse<Policy>>(`/api/policies`, { query: { customerId: id, size: 50 } });
        setPolicies(p.content);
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
      const payload: CustomerRequest = {
        fullName: form.fullName, email: form.email,
        phone: form.phone || undefined,
        address: form.address || undefined,
        dob: form.dob || undefined,
      };
      await api(`/api/customers/${id}`, { method: "PUT", body: payload });
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Failed to save");
    } finally {
      setLoading(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this customer? Linked policies and claims will be removed.")) return;
    setDeleting(true);
    try {
      await api(`/api/customers/${id}`, { method: "DELETE" });
      router.push("/customers");
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Delete failed");
      setDeleting(false);
    }
  }

  if (err && !form) return <div className="text-danger">{err}</div>;
  if (!form) return <div className="text-muted">Loading…</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{form.fullName}</h1>
          <p className="text-sm text-muted mt-1">Customer · ID {id}</p>
        </div>
        <Button variant="danger" onClick={remove} loading={deleting}>Delete</Button>
      </div>

      <Card>
        <CardHeader title="Profile" subtitle="Edit customer details" />
        <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Full name" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <Input label="Email"     required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone"     value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Date of birth" type="date" value={form.dob ?? ""} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
          <div className="md:col-span-2">
            <Input label="Address" value={form.address ?? ""} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          {err && <div className="md:col-span-2 text-sm text-danger">{err}</div>}
          <div className="md:col-span-2 flex justify-end pt-2">
            <Button type="submit" loading={loading}>Save changes</Button>
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader title="Linked policies" subtitle={`${policies.length} total`} />
        <Table>
          <THead>
            <TR>
              <TH>Policy #</TH><TH>Type</TH><TH>Status</TH>
              <TH>Coverage</TH><TH>Premium</TH><TH>End date</TH>
            </TR>
          </THead>
          <tbody>
            {policies.length === 0 && (
              <TR><TD className="text-muted" >No policies yet.</TD><TD><span/></TD><TD><span/></TD><TD><span/></TD><TD><span/></TD><TD><span/></TD></TR>
            )}
            {policies.map((p) => (
              <TR key={p.id} onClick={() => (window.location.href = `/policies/${p.id}`)}>
                <TD className="font-mono text-accent">{p.policyNumber}</TD>
                <TD>{p.type}</TD>
                <TD>
                  <Badge tone={p.status === "ACTIVE" ? "success" : p.status === "EXPIRED" ? "warn" : "danger"}>
                    {p.status}
                  </Badge>
                </TD>
                <TD>${p.coverageAmount.toLocaleString()}</TD>
                <TD>${p.premiumAmount.toLocaleString()}</TD>
                <TD>{p.endDate}</TD>
              </TR>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
