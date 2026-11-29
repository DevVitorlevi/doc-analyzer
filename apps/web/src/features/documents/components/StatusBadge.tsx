import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

import type { DocumentStatus } from "../types";

interface StatusConfig {
  label: string;
  className: string;
  Icon: typeof CircleCheck;
  spins?: boolean;
}

const STATUS_CONFIG: Record<DocumentStatus, StatusConfig> = {
  COMPLETED: {
    label: "Concluído",
    className: "bg-success/10 text-[#166534]",
    Icon: CircleCheck,
  },
  PROCESSING: {
    label: "Processando",
    className: "bg-primary/10 text-primary",
    Icon: LoaderCircle,
    spins: true,
  },
  FAILED: {
    label: "Falhou",
    className: "bg-error/10 text-error",
    Icon: CircleAlert,
  },
};

interface StatusBadgeProps {
  status: DocumentStatus;
  className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const { label, className: tone, Icon, spins = false } = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1",
        "text-sm leading-none font-medium whitespace-nowrap 2xl:text-base",
        tone,
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          "size-4 shrink-0",
          spins && "animate-spin motion-reduce:animate-none",
        )}
      />
      {label}
    </span>
  );
}
