import clsx from "clsx";
import { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

export function StatCard({
  label,
  value,
  sub,
  icon,
  tone = "accent",
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon?: ReactNode;
  tone?: "accent" | "info" | "warn" | "danger";
}) {
  const toneColor = {
    accent: "text-accent",
    info: "text-accent2",
    warn: "text-warn",
    danger: "text-danger",
  }[tone];

  return (
    <Card className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full opacity-20 blur-2xl"
        style={{
          background:
            tone === "accent"
              ? "rgba(16,185,129,0.6)"
              : tone === "info"
              ? "rgba(34,211,238,0.6)"
              : tone === "warn"
              ? "rgba(245,158,11,0.6)"
              : "rgba(244,63,94,0.6)",
        }}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-muted">{label}</span>
        {icon && <span className={clsx("opacity-70", toneColor)}>{icon}</span>}
      </div>
      <div className="mt-3 text-2xl font-semibold text-fg">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted">{sub}</div>}
    </Card>
  );
}
