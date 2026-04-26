"use client";

import clsx from "clsx";
import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = "primary", size = "md", loading, className, children, disabled, ...props },
  ref
) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-accent/60 disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes: Record<Size, string> = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
  };
  const variants: Record<Variant, string> = {
    primary:
      "bg-accent text-black hover:bg-emerald-400 shadow-[0_0_24px_-4px_rgba(16,185,129,0.6)]",
    ghost:
      "bg-transparent text-fg hover:bg-white/5 border border-transparent",
    outline:
      "bg-transparent text-fg border border-border hover:border-accent/60 hover:text-accent",
    danger:
      "bg-danger/90 text-white hover:bg-danger",
  };

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={clsx(base, sizes[size], variants[variant], className)}
      {...props}
    >
      {loading ? <span className="animate-pulse">…</span> : children}
    </button>
  );
});
