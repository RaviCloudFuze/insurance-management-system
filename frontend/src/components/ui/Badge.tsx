import clsx from "clsx";

type Tone = "neutral" | "success" | "warn" | "danger" | "info";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-white/5 text-fg/80 border-white/10",
  success: "bg-accent/10 text-accent border-accent/30",
  warn:    "bg-warn/10 text-warn border-warn/30",
  danger:  "bg-danger/10 text-danger border-danger/30",
  info:    "bg-accent2/10 text-accent2 border-accent2/30",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
