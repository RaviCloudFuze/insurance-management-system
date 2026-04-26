"use client";

import { useEffect, useState } from "react";
import {
  Users,
  ShieldCheck,
  FileClock,
  DollarSign,
  CheckCircle2,
} from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { StatCard } from "@/components/charts/StatCard";
import { api } from "@/lib/api";
import type { Stats } from "@/lib/types";
import {
  BarChart, Bar, PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  XAxis, YAxis, CartesianGrid,
} from "recharts";

const TYPE_COLORS: Record<string, string> = {
  HEALTH:  "#10b981",
  VEHICLE: "#22d3ee",
  LIFE:    "#a855f7",
};

const STATUS_COLORS: Record<string, string> = {
  PENDING:  "#f59e0b",
  APPROVED: "#10b981",
  REJECTED: "#f43f5e",
};

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api<Stats>("/api/dashboard/stats")
      .then(setStats)
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <div className="text-danger">{err}</div>;
  if (!stats) return <div className="text-muted">Loading…</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted mt-1">
          Overview of customers, policies, and claims across the platform.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Customers"        value={stats.totalCustomers}   icon={<Users className="h-4 w-4" />} />
        <StatCard label="Total Policies"   value={stats.totalPolicies}    icon={<ShieldCheck className="h-4 w-4" />} tone="info" />
        <StatCard label="Active Policies"  value={stats.activePolicies}   icon={<CheckCircle2 className="h-4 w-4" />} />
        <StatCard label="Pending Claims"   value={stats.pendingClaims}    icon={<FileClock className="h-4 w-4" />} tone="warn" />
        <StatCard label="Est. Annual Revenue" value={formatMoney(stats.estimatedAnnualRevenue)} icon={<DollarSign className="h-4 w-4" />} tone="info" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Policies by Type" subtitle="Distribution across product lines" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.policiesByType}>
                <CartesianGrid stroke="#1b222b" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="type" stroke="#6b7685" fontSize={12} />
                <YAxis stroke="#6b7685" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: "#0c1014", border: "1px solid #1b222b", borderRadius: 8 }}
                  labelStyle={{ color: "#e6edf3" }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {stats.policiesByType.map((s) => (
                    <Cell key={s.type} fill={TYPE_COLORS[s.type] ?? "#10b981"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Claims by Status" subtitle="Approval pipeline snapshot" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.claimsByStatus}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  stroke="#07090c"
                >
                  {stats.claimsByStatus.map((s) => (
                    <Cell key={s.status} fill={STATUS_COLORS[s.status] ?? "#10b981"} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#0c1014", border: "1px solid #1b222b", borderRadius: 8 }}
                  labelStyle={{ color: "#e6edf3" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-4 mt-2 text-xs text-muted">
            {stats.claimsByStatus.map((s) => (
              <div key={s.status} className="flex items-center gap-1.5">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ background: STATUS_COLORS[s.status] ?? "#10b981" }}
                />
                {s.status} ({s.count})
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
