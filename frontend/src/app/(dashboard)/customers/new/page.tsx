"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { api, ApiError } from "@/lib/api";
import type { Customer, CustomerRequest } from "@/lib/types";

export default function NewCustomerPage() {
  const router = useRouter();
  const [form, setForm] = useState<CustomerRequest>({
    fullName: "", email: "", phone: "", address: "", dob: "",
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function set<K extends keyof CustomerRequest>(k: K, v: CustomerRequest[K]) {
    setForm({ ...form, [k]: v });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setLoading(true);
    try {
      const payload: CustomerRequest = {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone || undefined,
        address: form.address || undefined,
        dob: form.dob || undefined,
      };
      const created = await api<Customer>("/api/customers", { method: "POST", body: payload });
      router.push(`/customers/${created.id}`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Failed to create customer");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">New customer</h1>
        <p className="text-sm text-muted mt-1">Create a customer record. They can later be linked to policies.</p>
      </div>

      <Card>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Full name"  required value={form.fullName}  onChange={(e) => set("fullName", e.target.value)} />
          <Input label="Email"      required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          <Input label="Phone"      value={form.phone ?? ""}  onChange={(e) => set("phone", e.target.value)} />
          <Input label="Address"    value={form.address ?? ""} onChange={(e) => set("address", e.target.value)} />
          <Input label="Date of birth" type="date" value={form.dob ?? ""} onChange={(e) => set("dob", e.target.value)} />
          {err && <div className="text-sm text-danger border border-danger/30 bg-danger/10 rounded-lg px-3 py-2">{err}</div>}
          <div className="flex gap-2 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" loading={loading}>Create</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
