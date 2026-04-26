"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";
import { api } from "@/lib/api";
import type { PageResponse, Policy, PolicyStatus, PolicyType } from "@/lib/types";

export default function PoliciesPage() {
  const [data, setData] = useState<PageResponse<Policy> | null>(null);
  const [type, setType] = useState<"" | PolicyType>("");
  const [status, setStatus] = useState<"" | PolicyStatus>("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    try {
      const res = await api<PageResponse<Policy>>("/api/policies", {
        query: { q, type: type || undefined, status: status || undefined, page, size: 20 },
      });
      setData(res);
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, type, status]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Policies</h1>
          <p className="text-sm text-muted mt-1">All issued policies across customers.</p>
        </div>
        <Link href="/policies/new">
          <Button><Plus className="h-4 w-4" /> New policy</Button>
        </Link>
      </div>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (setPage(0), load())}
            placeholder="Search policy number"
            className="bg-surface/70 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-accent/60 sm:col-span-2"
          />
          <Select
            value={type}
            onChange={(e) => { setType(e.target.value as PolicyType | ""); setPage(0); }}
            options={[
              { value: "",        label: "All types" },
              { value: "HEALTH",  label: "Health" },
              { value: "VEHICLE", label: "Vehicle" },
              { value: "LIFE",    label: "Life" },
            ]}
          />
          <Select
            value={status}
            onChange={(e) => { setStatus(e.target.value as PolicyStatus | ""); setPage(0); }}
            options={[
              { value: "",          label: "All statuses" },
              { value: "ACTIVE",    label: "Active" },
              { value: "EXPIRED",   label: "Expired" },
              { value: "CANCELLED", label: "Cancelled" },
            ]}
          />
        </div>

        {err && <div className="text-danger text-sm mb-3">{err}</div>}

        <Table>
          <THead>
            <TR>
              <TH>Policy #</TH><TH>Customer</TH><TH>Type</TH>
              <TH>Status</TH><TH>Coverage</TH><TH>Premium</TH><TH>Ends</TH>
            </TR>
          </THead>
          <tbody>
            {data?.content.length === 0 && (
              <TR><TD className="text-muted">No policies.</TD><TD><span/></TD><TD><span/></TD><TD><span/></TD><TD><span/></TD><TD><span/></TD><TD><span/></TD></TR>
            )}
            {data?.content.map((p) => (
              <TR key={p.id} onClick={() => (window.location.href = `/policies/${p.id}`)}>
                <TD className="font-mono text-accent">{p.policyNumber}</TD>
                <TD>{p.customerName}</TD>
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

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 text-sm text-muted">
            <div>Page {data.page + 1} of {data.totalPages} · {data.totalElements} total</div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Prev</Button>
              <Button size="sm" variant="outline" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
