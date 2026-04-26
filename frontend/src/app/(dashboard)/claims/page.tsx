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
import type { Claim, ClaimStatus, PageResponse } from "@/lib/types";

export default function ClaimsPage() {
  const [data, setData] = useState<PageResponse<Claim> | null>(null);
  const [status, setStatus] = useState<"" | ClaimStatus>("");
  const [page, setPage] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    try {
      const res = await api<PageResponse<Claim>>("/api/claims", {
        query: { status: status || undefined, page, size: 20 },
      });
      setData(res);
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status]);

  function toneFor(s: ClaimStatus) {
    return s === "APPROVED" ? "success" : s === "REJECTED" ? "danger" : "warn";
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Claims</h1>
          <p className="text-sm text-muted mt-1">File and review claims against active policies.</p>
        </div>
        <Link href="/claims/new">
          <Button><Plus className="h-4 w-4" /> File claim</Button>
        </Link>
      </div>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
          <div className="sm:col-span-3" />
          <Select
            value={status}
            onChange={(e) => { setStatus(e.target.value as ClaimStatus | ""); setPage(0); }}
            options={[
              { value: "",         label: "All statuses" },
              { value: "PENDING",  label: "Pending" },
              { value: "APPROVED", label: "Approved" },
              { value: "REJECTED", label: "Rejected" },
            ]}
          />
        </div>

        {err && <div className="text-danger text-sm mb-3">{err}</div>}

        <Table>
          <THead>
            <TR>
              <TH>Claim #</TH><TH>Policy</TH><TH>Amount</TH>
              <TH>Status</TH><TH>Filed</TH>
            </TR>
          </THead>
          <tbody>
            {data?.content.length === 0 && (
              <TR><TD className="text-muted">No claims.</TD><TD><span/></TD><TD><span/></TD><TD><span/></TD><TD><span/></TD></TR>
            )}
            {data?.content.map((c) => (
              <TR key={c.id} onClick={() => (window.location.href = `/claims/${c.id}`)}>
                <TD className="font-mono text-accent">{c.claimNumber}</TD>
                <TD>{c.policyNumber}</TD>
                <TD>${c.amount.toLocaleString()}</TD>
                <TD><Badge tone={toneFor(c.status)}>{c.status}</Badge></TD>
                <TD>{new Date(c.filedAt).toLocaleDateString()}</TD>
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
