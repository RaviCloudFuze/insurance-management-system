"use client";

import clsx from "clsx";
import { SelectHTMLAttributes, forwardRef } from "react";

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, Props>(function Select(
  { label, options, className, ...props },
  ref
) {
  return (
    <label className="block">
      {label && (
        <span className="block text-xs uppercase tracking-wider text-muted mb-1.5">
          {label}
        </span>
      )}
      <select
        ref={ref}
        className={clsx(
          "w-full bg-surface/70 border border-border text-fg rounded-lg px-3 py-2 text-sm",
          "outline-none focus:border-accent/60 focus:ring-2 focus:ring-accent/20",
          className
        )}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-surface text-fg">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
});
