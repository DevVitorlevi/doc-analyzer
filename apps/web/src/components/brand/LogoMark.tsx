import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export function LogoMark({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      className={cn("size-8 shrink-0", className)}
      {...props}
    >
      <rect width="32" height="32" rx="8" fill="var(--color-primary)" />
      <path
        d="M10 7h8.5L23 11.5V25a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"
        fill="#fff"
      />
      <rect
        x="12"
        y="14"
        width="8"
        height="3"
        rx="1"
        fill="var(--color-highlight)"
      />
      <rect
        x="12"
        y="19"
        width="6"
        height="1.6"
        rx=".8"
        fill="var(--color-border)"
      />
      <rect
        x="12"
        y="22"
        width="8"
        height="1.6"
        rx=".8"
        fill="var(--color-border)"
      />
    </svg>
  );
}
