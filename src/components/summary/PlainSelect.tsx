import type { ComponentProps } from "react";

/** Underlined native select, so phones get their own picker. */
export default function PlainSelect({ className = "", ...props }: ComponentProps<"select">) {
  return (
    <span className={`relative inline-flex max-w-full ${className}`}>
      <select
        {...props}
        className="min-h-11 w-full cursor-pointer appearance-none truncate border-b border-faint bg-transparent pr-6 font-semibold text-foreground"
      />
      <svg
        aria-hidden
        viewBox="0 0 10 6"
        className="pointer-events-none absolute right-1 top-1/2 w-2.5 -translate-y-1/2 text-muted-foreground"
      >
        <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </span>
  );
}
