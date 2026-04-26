"use client";

import clsx from "clsx";
import { InputHTMLAttributes, forwardRef } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { label, hint, error, className, ...props },
  ref
) {
  return (
    <label className="block">
      {label && (
        <span className="block text-xs uppercase tracking-wider text-muted mb-1.5">
          {label}
        </span>
      )}
      <input
        ref={ref}
        className={clsx(
          "w-full bg-surface/70 border border-border text-fg placeholder:text-muted/70",
          "rounded-lg px-3 py-2 text-sm outline-none transition-colors",
          "focus:border-accent/60 focus:ring-2 focus:ring-accent/20",
          error && "border-danger/60 focus:border-danger focus:ring-danger/30",
          className
        )}
        {...props}
      />
      {hint && !error && <span className="block text-xs text-muted mt-1">{hint}</span>}
      {error && <span className="block text-xs text-danger mt-1">{error}</span>}
    </label>
  );
});
