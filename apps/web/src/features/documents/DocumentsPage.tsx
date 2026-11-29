import { Plus } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { FILE_INPUT_ACCEPT } from "@/features/documents/utils/file-validation";

import AnalysisModal from "./components/AnalysisModal";
import ConfirmDeleteDialog from "./components/ConfirmDeleteDialog";
import DocumentList from "./components/DocumentList";
import DocumentsEmptyState from "./components/DocumentsEmptyState";
import DocumentsToolbar from "./components/DocumentsToolbar";
import SelectionBar from "./components/SelectionBar";
import UploadModal from "./components/UploadModal";
import { notifyDeleteReport } from "./delete-feedback";
import { useDocuments } from "./queries";
import { useDeleteDocuments } from "./hooks/use-delete-documents";
import { useFileDrop } from "./hooks/use-file-drop";
import { useFilePicker } from "./hooks/use-file-picker";
import { useProcessingNotifications } from "./hooks/use-processing-notifications";
import {
  countByStatus,
  filterDocuments,
  type StatusFilter,
} from "./utils/filter-documents";

const LOADING_SKELETON_COUNT = 4;
const LOADING_LABEL = "Carregando documentos...";
const LOAD_ERROR_MESSAGE = "Não foi possível carregar seus documentos.";
const FILE_INPUT_LABEL = "Selecionar arquivo";
const DOCUMENTS_AREA_LABEL = "Área de documentos";
const CONTROLS_MIN_DOCUMENTS = 5;
const EMPTY_SELECTION: ReadonlySet<string> = new Set();
const NO_IDS: readonly string[] = [];

const skeletonItems = Array.from(
  { length: LOADING_SKELETON_COUNT },
  (_, index) => index,
);

function formatDocumentCount(count: number): string {
  return `${count} ${count === 1 ? "Documento" : "Documentos"}`;
}

export default function DocumentsPage() {
  const documents = useDocuments();

  useProcessingNotifications(documents.data);
  const { deleteDocuments, isDeleting } = useDeleteDocuments();
  const documentItems = documents.data;
  const {
    inputRef,
    openPicker,
    handleInputChange,
    handleDroppedFiles,
    chosenFile,
    clearChosenFile,
  } = useFilePicker();
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState<readonly string[]>(NO_IDS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const { isDragOver, dropZoneProps } = useFileDrop({
    disabled:
      !documents.isSuccess ||
      chosenFile !== null ||
      analysisId !== null ||
      isDeleteOpen,
    onDropFiles: handleDroppedFiles,
  });

  const [selectedIds, setSelectedIds] =
    useState<ReadonlySet<string>>(EMPTY_SELECTION);

  const visibleDocuments = useMemo(
    () =>
      documentItems === undefined
        ? []
        : filterDocuments(documentItems, query, statusFilter),
    [documentItems, query, statusFilter],
  );

  const statusCounts = useMemo(
    () => countByStatus(documentItems ?? []),
    [documentItems],
  );
  const selectedDocumentIds = useMemo(() => {
    const visibleSelected = visibleDocuments
      .filter((item) => selectedIds.has(item.id))
      .map((item) => item.id);

    return visibleSelected.length === 0
      ? EMPTY_SELECTION
      : new Set(visibleSelected);
  }, [visibleDocuments, selectedIds]);

  const handleToggle = useCallback((id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }, []);

  const handleToggleAll = useCallback(() => {
    setSelectedIds((current) => {
      const next = new Set(current);
      const allSelected = visibleDocuments.every((item) => next.has(item.id));

      for (const item of visibleDocuments) {
        if (allSelected) {
          next.delete(item.id);
        } else {
          next.add(item.id);
        }
      }

      return next;
    });
  }, [visibleDocuments]);

  const handleClearSelection = useCallback(() => {
    setSelectedIds(EMPTY_SELECTION);
  }, []);

  const handleOpenAnalysis = useCallback((id: string) => {
    setAnalysisId(id);
  }, []);

  const handleCloseAnalysis = useCallback(() => {
    setAnalysisId(null);
  }, []);

  function handleClearFilters() {
    setQuery("");
    setStatusFilter("ALL");
  }

  function handleRequestDelete() {
    if (selectedDocumentIds.size > 0) {
      setIdsToDelete(Array.from(selectedDocumentIds));
      setIsDeleteOpen(true);
    }
  }

  async function handleConfirmDelete() {
    const report = await deleteDocuments(idsToDelete);

    if (report === null) {
      return;
    }

    setIsDeleteOpen(false);

    if (report.sessionExpired) {
      return;
    }

    setSelectedIds(new Set(report.failedIds));
    notifyDeleteReport(report);
  }

  const isEmpty = documents.isSuccess && documents.data.length === 0;
  const hasDocuments = documents.isSuccess && documents.data.length > 0;
  const showControls =
    hasDocuments && documents.data.length >= CONTROLS_MIN_DOCUMENTS;
  const isFiltering = query.trim() !== "" || statusFilter !== "ALL";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 2xl:max-w-7xl 2xl:gap-8">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-medium tracking-tight text-text-primary 2xl:text-4xl">
            Documentos
          </h1>

          {hasDocuments && (
            <p className="mt-1 text-sm text-text-secondary 2xl:text-base">
              {formatDocumentCount(documents.data.length)}
            </p>
          )}
        </div>

        {documents.isSuccess && (
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <Button
              ref={addButtonRef}
              className="min-h-11 cursor-pointer gap-2 pr-5 pl-4 2xl:min-h-12 2xl:text-base"
              onClick={openPicker}
            >
              <Plus aria-hidden="true" className="size-5 shrink-0" />
              Adicionar documento
            </Button>

            <input
              ref={inputRef}
              type="file"
              accept={FILE_INPUT_ACCEPT}
              aria-label={FILE_INPUT_LABEL}
              className="hidden"
              tabIndex={-1}
              onChange={handleInputChange}
            />
          </div>
        )}
      </header>

      <div
        role="region"
        aria-label={DOCUMENTS_AREA_LABEL}
        aria-busy={documents.isPending}
        data-drag-active={isDragOver}
        {...dropZoneProps}
        className={[
          "flex min-h-104 flex-1 flex-col gap-4 p-4 lg:p-6",
          "rounded-(--radius-container) motion-safe:transition-colors",
          isEmpty ? "border-2 border-dashed" : "border",
          isDragOver
            ? "border-primary bg-primary/5"
            : "border-border bg-surface-white",
        ].join(" ")}
      >
        {documents.isPending && (
          <div role="status" className="flex flex-col gap-2">
            <span className="sr-only">{LOADING_LABEL}</span>

            {skeletonItems.map((item) => (
              <div
                key={item}
                aria-hidden="true"
                className="h-16 animate-pulse rounded-lg bg-document-card motion-reduce:animate-none"
              />
            ))}
          </div>
        )}

        {documents.isError && (
          <div
            role="alert"
            className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center"
          >
            <p className="max-w-md text-base leading-6 text-text-primary 2xl:text-lg">
              {LOAD_ERROR_MESSAGE}
            </p>

            <Button
              variant="secondary"
              className="min-h-11 cursor-pointer"
              onClick={() => void documents.refetch()}
            >
              Tentar novamente
            </Button>
          </div>
        )}

        {isEmpty && (
          <DocumentsEmptyState
            isDragActive={isDragOver}
            onChooseFile={openPicker}
          />
        )}

        {showControls && (
          <DocumentsToolbar
            query={query}
            onQueryChange={setQuery}
            status={statusFilter}
            onStatusChange={setStatusFilter}
            counts={statusCounts}
          />
        )}

        {hasDocuments && isFiltering && (
          <p role="status" className="sr-only">
            {`${visibleDocuments.length} de ${documents.data.length} documentos`}
          </p>
        )}

        {hasDocuments && visibleDocuments.length > 0 && (
          <DocumentList
            documents={visibleDocuments}
            selectedIds={selectedDocumentIds}
            onToggle={handleToggle}
            onToggleAll={handleToggleAll}
            onOpen={handleOpenAnalysis}
          />
        )}

        {hasDocuments && visibleDocuments.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
            <p className="text-lg font-medium text-text-primary 2xl:text-xl">
              Nenhum documento encontrado
            </p>
            <p className="text-base text-text-secondary">
              Tente outro termo ou remova os filtros.
            </p>
            <Button
              variant="secondary"
              className="mt-2 min-h-11 cursor-pointer"
              onClick={handleClearFilters}
            >
              Limpar filtros
            </Button>
          </div>
        )}

        <SelectionBar
          selectedCount={selectedDocumentIds.size}
          onDelete={handleRequestDelete}
          onClear={handleClearSelection}
        />
      </div>

      <UploadModal
        file={chosenFile}
        onClose={clearChosenFile}
        returnFocusRef={addButtonRef}
      />

      <AnalysisModal documentId={analysisId} onClose={handleCloseAnalysis} />

      <ConfirmDeleteDialog
        open={isDeleteOpen}
        count={idsToDelete.length}
        isDeleting={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onOpenChange={setIsDeleteOpen}
      />
    </div>
  );
}
