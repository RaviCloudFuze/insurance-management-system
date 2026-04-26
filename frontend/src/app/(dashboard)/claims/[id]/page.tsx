"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { api, ApiError } from "@/lib/api";
import { getCachedUser } from "@/lib/auth";
import type { Claim, ClaimStatus } from "@/lib/types";

export default function ClaimDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [claim, setClaim] = useState<Claim | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const me = getCachedUser();
  const isAdmin = me?.role === "ADMIN";

  async function load() {
    try {
      setClaim(await api<Claim>(`/api/claims/${id}`));
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function review(status: "APPROVED" | "REJECTED") {
    if (!claim) return;
    if (!confirm(`Mark claim ${claim.claimNumber} as ${status}?`)) return;
    setErr(null); setBusy(true);
    try {
      const updated = await api<Claim>(`/api/claims/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      setClaim(updated);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  if (err && !claim) return <div className="text-danger">{err}</div>;
  if (!claim) return <div className="text-muted">Loading…</div>;

  const tone: Record<ClaimStatus, "success" | "danger" | "warn"> = {
    APPROVED: "success",
    REJECTED: "danger",
    PENDING: "warn",
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold font-mono text-accent">{claim.claimNumber}</h1>
          <p className="text-sm text-muted mt-1">
            Policy <span className="text-fg">{claim.policyNumber}</span> · filed{" "}
            {new Date(claim.filedAt).toLocaleString()}
          </p>
        </div>
        <Badge tone={tone[claim.status]}>{claim.status}</Badge>
      </div>

      <Card>
        <CardHeader title="Claim details" />
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-wider text-muted">Amount</dt>
            <dd className="text-fg mt-1">${claim.amount.toLocaleString()}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-muted">Status</dt>
            <dd className="mt-1"><Badge tone={tone[claim.status]}>{claim.status}</Badge></dd>
          </div>
          {claim.reviewedAt && (
            <>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">Reviewed by</dt>
                <dd className="text-fg mt-1">User #{claim.reviewedBy}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">Reviewed at</dt>
                <dd className="text-fg mt-1">{new Date(claim.reviewedAt).toLocaleString()}</dd>
              </div>
            </>
          )}
          <div className="col-span-2">
            <dt className="text-xs uppercase tracking-wider text-muted">Description</dt>
            <dd className="text-fg/90 mt-1 whitespace-pre-wrap">{claim.description}</dd>
          </div>
        </dl>

        {err && <div className="text-danger text-sm mt-4">{err}</div>}

        {isAdmin && claim.status === "PENDING" && (
          <div className="flex gap-2 justify-end mt-6 pt-4 border-t border-border">
            <Button variant="danger" onClick={() => review("REJECTED")} loading={busy}>Reject</Button>
            <Button onClick={() => review("APPROVED")} loading={busy}>Approve</Button>
          </div>
        )}
      </Card>
    </div>
  );
}
