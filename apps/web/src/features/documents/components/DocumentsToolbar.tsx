import { Search } from "lucide-react";

import { cn } from "@/lib/utils";

import type { StatusCounts, StatusFilter } from "../utils/filter-documents";

const FILTERS: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: "ALL", label: "Todos" },
  { value: "COMPLETED", label: "Concluídos" },
  { value: "PROCESSING", label: "Processando" },
  { value: "FAILED", label: "Falharam" },
];

interface DocumentsToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  counts: StatusCounts;
}

export default function DocumentsToolbar({
  query,
  onQueryChange,
  status,
  onStatusChange,
  counts,
}: DocumentsToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative w-full sm:max-w-xs 2xl:max-w-sm">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-text-secondary"
        />

        <input
          type="search"
          name="busca"
          autoComplete="off"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          aria-label="Buscar documentos"
          placeholder="Buscar por título…"
          className={cn(
            "min-h-11 w-full rounded-lg border border-border bg-surface-white",
            "pr-3 pl-10 text-base text-text-primary placeholder:text-text-secondary",
            "focus-visible:outline-2 focus-visible:outline-primary",
            "2xl:min-h-12",
          )}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.filter(
          ({ value }) =>
            value === "ALL" || counts[value] > 0 || value === status,
        ).map(({ value, label }) => {
          const active = value === status;

          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => onStatusChange(value)}
              className={cn(
                "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full",
                "border px-4 text-sm font-medium 2xl:min-h-11 2xl:text-base",
                "transition-colors duration-(--interaction-transition-duration)",
                "motion-reduce:transition-none",
                "focus-visible:outline-2 focus-visible:outline-offset-2",
                "focus-visible:outline-primary",
                active
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-surface-white text-text-secondary hover:bg-preview hover:text-text-primary",
              )}
            >
              {label}{" "}
              <span className="tabular-nums opacity-80">{counts[value]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
