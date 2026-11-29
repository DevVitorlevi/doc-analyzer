import {
  formatDate,
  formatSize,
  mimeToLabel,
} from "@/features/documents/utils/format";
import { cn } from "@/lib/utils";

import type { DocumentListItem } from "../types";

import { ROW_GRID_CLASS } from "./document-list-layout";
import StatusBadge from "./StatusBadge";

const META_SEPARATOR = " · ";

interface DocumentRowProps {
  item: DocumentListItem;
  selected: boolean;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
}

export default function DocumentRow({
  item,
  selected,
  onToggle,
  onOpen,
}: DocumentRowProps) {
  const typeLabel = mimeToLabel(item.mimeType);
  const size = formatSize(item.sizeBytes);
  const date = formatDate(item.createdAt);

  const mobileMeta = [typeLabel, size, date]
    .filter((part) => part !== "")
    .join(META_SEPARATOR);

  return (
    <li
      className={cn(
        ROW_GRID_CLASS,
        "relative min-h-16 border-b border-border px-3 py-2 last:border-b-0",
        "transition-colors duration-(--interaction-transition-duration)",
        "motion-reduce:transition-none 2xl:min-h-18 2xl:px-4",
        selected ? "bg-selection" : "hover:bg-preview",
      )}
    >
      <input
        type="checkbox"
        checked={selected}
        onChange={() => onToggle(item.id)}
        aria-label={`Selecionar ${item.title}`}
        className="relative z-10 size-5 cursor-pointer accent-primary 2xl:size-6"
      />

      <div className="min-w-0">
        <button
          type="button"
          title={item.title}
          onClick={() => onOpen(item.id)}
          className={cn(
            "block max-w-full cursor-pointer truncate text-left text-base",
            "font-medium text-text-primary 2xl:text-lg",
            "after:absolute after:inset-0 after:rounded-lg",
            "focus-visible:outline-none focus-visible:after:-outline-offset-2",
            "focus-visible:after:outline-2 focus-visible:after:outline-primary",
          )}
        >
          {item.title}
        </button>

        <p className="truncate text-sm text-text-secondary md:hidden">
          {mobileMeta}
        </p>
      </div>

      <span className="hidden text-sm text-text-secondary md:block 2xl:text-base">
        {typeLabel}
      </span>
      <span className="hidden text-sm text-text-secondary tabular-nums md:block 2xl:text-base">
        {size}
      </span>
      <span className="hidden text-sm text-text-secondary tabular-nums md:block 2xl:text-base">
        {date}
      </span>

      <StatusBadge status={item.status} />
    </li>
  );
}
