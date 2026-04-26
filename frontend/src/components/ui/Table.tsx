import clsx from "clsx";
import { ReactNode } from "react";

export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={clsx("overflow-x-auto rounded-xl border border-border", className)}>
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return (
    <thead className="bg-surface/80 text-muted text-[11px] uppercase tracking-wider">
      {children}
    </thead>
  );
}

export function TH({ children, className }: { children: ReactNode; className?: string }) {
  return <th className={clsx("px-4 py-3 text-left font-medium", className)}>{children}</th>;
}

export function TR({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <tr
      onClick={onClick}
      className={clsx(
        "border-t border-border transition-colors",
        onClick && "cursor-pointer hover:bg-white/[0.025]"
      )}
    >
      {children}
    </tr>
  );
}

export function TD({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={clsx("px-4 py-3 text-fg/90", className)}>{children}</td>;
}
