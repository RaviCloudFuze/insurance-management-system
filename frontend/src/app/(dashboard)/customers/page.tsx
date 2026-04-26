"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";
import { api } from "@/lib/api";
import type { Customer, PageResponse } from "@/lib/types";

export default function CustomersPage() {
  const [data, setData] = useState<PageResponse<Customer> | null>(null);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    try {
      const res = await api<PageResponse<Customer>>("/api/customers", {
        query: { q, page, size: 20 },
      });
      setData(res);
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(0);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Customers</h1>
          <p className="text-sm text-muted mt-1">Manage customer records and link them to policies.</p>
        </div>
        <Link href="/customers/new">
          <Button><Plus className="h-4 w-4" /> Add customer</Button>
        </Link>
      </div>

      <Card>
        <form onSubmit={onSearch} className="flex items-center gap-3 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name or email"
              className="w-full bg-surface/70 border border-border rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-accent/60"
            />
          </div>
          <Button type="submit" variant="outline">Search</Button>
        </form>

        {err && <div className="text-danger text-sm mb-3">{err}</div>}

        <Table>
          <THead>
            <TR>
              <TH>ID</TH>
              <TH>Name</TH>
              <TH>Email</TH>
              <TH>Phone</TH>
              <TH>DOB</TH>
            </TR>
          </THead>
          <tbody>
            {data?.content.length === 0 && (
              <TR>
                <TD className="text-muted" ><span></span></TD>
                <TD className="text-muted">No customers found.</TD>
                <TD><span></span></TD><TD><span></span></TD><TD><span></span></TD>
              </TR>
            )}
            {data?.content.map((c) => (
              <TR key={c.id} onClick={() => (window.location.href = `/customers/${c.id}`)}>
                <TD className="text-muted">{c.id}</TD>
                <TD className="font-medium">{c.fullName}</TD>
                <TD>{c.email}</TD>
                <TD>{c.phone ?? "—"}</TD>
                <TD>{c.dob ?? "—"}</TD>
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
