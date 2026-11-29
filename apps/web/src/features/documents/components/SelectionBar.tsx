import { Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";

const SINGLE_SELECTION_COUNT = 1;

function formatSelectionLabel(count: number): string {
  return count === SINGLE_SELECTION_COUNT
    ? `${count} documento selecionado`
    : `${count} documentos selecionados`;
}

interface SelectionBarProps {
  selectedCount: number;
  onDelete: () => void;
  onClear: () => void;
}

export default function SelectionBar({
  selectedCount,
  onDelete,
  onClear,
}: SelectionBarProps) {
  if (selectedCount < 1) {
    return null;
  }

  return (
    <div
      role="toolbar"
      aria-label="Ações da seleção"
      className={cn(
        "sticky bottom-4 z-20 mt-auto flex w-fit max-w-full flex-wrap items-center",
        "gap-x-4 gap-y-2 self-center rounded-xl bg-text-primary py-2 pr-2 pl-5",
        "text-white shadow-[0_12px_32px_-8px_rgb(14_23_38/0.5)]",
        "motion-safe:animate-fade-in",
      )}
    >
      <span aria-live="polite" className="text-sm font-medium 2xl:text-base">
        {formatSelectionLabel(selectedCount)}
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onClear}
          className={cn(
            "min-h-10 cursor-pointer rounded-lg px-3 text-sm font-medium text-white/90",
            "transition-colors motion-reduce:transition-none hover:bg-white/10",
            "focus-visible:outline-2 focus-visible:outline-offset-2",
            "focus-visible:outline-white 2xl:text-base",
          )}
        >
          Limpar seleção
        </button>

        <button
          type="button"
          onClick={onDelete}
          className={cn(
            "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg",
            "bg-error px-4 text-sm font-semibold text-white",
            "transition-[filter] motion-reduce:transition-none hover:brightness-110",
            "focus-visible:outline-2 focus-visible:outline-offset-2",
            "focus-visible:outline-white 2xl:text-base",
          )}
        >
          <Trash2 aria-hidden="true" className="size-4 shrink-0" />
          Excluir
        </button>
      </div>
    </div>
  );
}
