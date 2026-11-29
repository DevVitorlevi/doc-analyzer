import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import type { DocumentListItem } from "../types";

import DocumentRow from "./DocumentRow";
import { ROW_GRID_CLASS } from "./document-list-layout";

const LIST_LABEL = "Lista de documentos";
const SELECT_ALL_LABEL = "Selecionar todos os documentos";

interface DocumentListProps {
  documents: readonly DocumentListItem[];
  selectedIds: ReadonlySet<string>;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onOpen: (id: string) => void;
}

export default function DocumentList({
  documents,
  selectedIds,
  onToggle,
  onToggleAll,
  onOpen,
}: DocumentListProps) {
  const selectAllRef = useRef<HTMLInputElement>(null);

  const selectedCount = documents.filter((item) =>
    selectedIds.has(item.id),
  ).length;
  const allSelected =
    documents.length > 0 && selectedCount === documents.length;
  const someSelected = selectedCount > 0 && !allSelected;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  return (
    <div className="flex flex-col">
      <div
        className={cn(
          ROW_GRID_CLASS,
          "hidden border-b border-border px-3 pb-3 md:grid 2xl:px-4",
          "text-sm font-medium text-text-secondary 2xl:text-base",
        )}
      >
        <input
          ref={selectAllRef}
          type="checkbox"
          checked={allSelected}
          onChange={onToggleAll}
          aria-label={SELECT_ALL_LABEL}
          className="size-5 cursor-pointer accent-primary 2xl:size-6"
        />
        <span>Nome</span>
        <span>Tipo</span>
        <span>Tamanho</span>
        <span>Enviado em</span>
        <span>Status</span>
      </div>

      <ul aria-label={LIST_LABEL}>
        {documents.map((item) => (
          <DocumentRow
            key={item.id}
            item={item}
            selected={selectedIds.has(item.id)}
            onToggle={onToggle}
            onOpen={onOpen}
          />
        ))}
      </ul>
    </div>
  );
}
