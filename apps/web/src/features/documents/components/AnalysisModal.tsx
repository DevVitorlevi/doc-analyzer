import { useQueryClient } from "@tanstack/react-query";
import { Check, CircleAlert, Copy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  CLOSE_BUTTON_CLASSES,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  formatDate,
  formatSize,
  mimeToLabel,
} from "@/features/documents/utils/format";
import { getErrorMessage } from "@/lib/errors";
import { ApiError } from "@/lib/http";
import { cn } from "@/lib/utils";

import { DOCUMENTS_QUERY_KEY, useDocument, useRetryDocument } from "../queries";
import { notifyUploadError, notifyUploadResult } from "../upload-feedback";

import AnalysisFailureBlock from "./AnalysisFailureBlock";
import StatusBadge from "./StatusBadge";

const MODAL_TITLE = "Análise da IA";
const MODAL_DESCRIPTION = "Resultado da análise do documento selecionado.";
const LOADING_LABEL = "Carregando análise...";
const PROCESSING_MESSAGE =
  "Estamos analisando seu documento. Você pode fechar esta janela: avisaremos quando terminar.";
const TRUNCATED_MESSAGE =
  "Documento extenso: a análise considerou apenas parte do texto.";
const CLOSE_LABEL = "Fechar";
const COPY_LABEL = "Copiar análise";
const COPIED_LABEL = "Copiado";
const COPY_ERROR_MESSAGE = "Não foi possível copiar a análise.";
const COPIED_RESET_MS = 2000;
const METADATA_SEPARATOR = " · ";
const NOT_FOUND_STATUS = 404;
const CONFLICT_STATUS = 409;

function SkeletonLine({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "h-4 rounded bg-control-secondary motion-safe:animate-pulse",
        className,
      )}
    />
  );
}

function ReadingSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <SkeletonLine className="w-full" />
      <SkeletonLine className="w-11/12" />
      <SkeletonLine className="w-full" />
      <SkeletonLine className="w-4/5" />
      <SkeletonLine className="w-2/3" />
    </div>
  );
}

interface AnalysisModalProps {
  documentId: string | null;
  onClose: () => void;
}

export default function AnalysisModal({
  documentId,
  onClose,
}: AnalysisModalProps) {
  const queryClient = useQueryClient();
  const retryingRef = useRef(false);
  const [displayedId, setDisplayedId] = useState<string | null>(documentId);
  const [copied, setCopied] = useState(false);

  if (documentId !== null && documentId !== displayedId) {
    setDisplayedId(documentId);
  }

  const query = useDocument(displayedId);
  const retry = useRetryDocument();
  const isRetrying = retry.isPending;

  const notFound =
    query.error instanceof ApiError && query.error.status === NOT_FOUND_STATUS;

  useEffect(() => {
    if (notFound) {
      void queryClient.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEY });
    }
  }, [notFound, queryClient]);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timer = window.setTimeout(() => setCopied(false), COPIED_RESET_MS);

    return () => window.clearTimeout(timer);
  }, [copied]);

  const errorMessage =
    query.error instanceof ApiError
      ? getErrorMessage(query.error.code)
      : getErrorMessage("INTERNAL_ERROR");

  function handleRetryError(error: unknown) {
    notifyUploadError(error);

    if (!(error instanceof ApiError)) {
      return;
    }

    if (error.status === NOT_FOUND_STATUS) {
      void queryClient.invalidateQueries({
        queryKey: DOCUMENTS_QUERY_KEY,
        exact: true,
      });
      onClose();
      return;
    }

    if (error.status === CONFLICT_STATUS) {
      void queryClient.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEY });
    }
  }

  function handleRetry() {
    if (displayedId === null || retryingRef.current) {
      return;
    }

    retryingRef.current = true;

    retry.mutate(displayedId, {
      onSuccess: notifyUploadResult,
      onError: handleRetryError,
      onSettled: () => {
        retryingRef.current = false;
      },
    });
  }

  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      toast.error(COPY_ERROR_MESSAGE);
    }
  }

  const data = query.isSuccess ? query.data : null;
  const metadata =
    data === null
      ? ""
      : [
          mimeToLabel(data.mimeType),
          formatSize(data.sizeBytes),
          formatDate(data.createdAt),
        ]
          .filter((part) => part !== "")
          .join(METADATA_SEPARATOR);

  return (
    <Dialog
      open={documentId !== null}
      onOpenChange={(open) => {
        if (!open && !isRetrying) {
          onClose();
        }
      }}
    >
      <DialogContent
        hideCloseButton
        className="max-w-3xl p-0 2xl:max-w-4xl"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
      >
        <header className="sticky top-0 z-10 flex flex-col gap-3 border-b border-border bg-surface-white px-6 pt-6 pb-5 pr-16 2xl:px-10 2xl:pt-8 2xl:pb-6">
          <DialogClose
            aria-label={CLOSE_LABEL}
            disabled={isRetrying}
            className={cn(
              CLOSE_BUTTON_CLASSES,
              "absolute top-4 right-4 2xl:top-6 2xl:right-6",
            )}
          >
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </DialogClose>

          <DialogTitle className="text-sm font-medium text-text-secondary 2xl:text-base">
            {MODAL_TITLE}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {MODAL_DESCRIPTION}
          </DialogDescription>

          {query.isPending && (
            <div aria-hidden="true" className="flex flex-col gap-3">
              <div className="h-8 w-3/4 rounded bg-control-secondary motion-safe:animate-pulse" />
              <SkeletonLine className="w-1/2" />
            </div>
          )}

          {data !== null && (
            <>
              <h3 className="font-display text-2xl leading-tight font-medium text-balance wrap-break-word text-text-primary 2xl:text-4xl">
                {data.title}
              </h3>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <StatusBadge status={data.status} />
                <p className="text-sm text-text-secondary 2xl:text-base">
                  {metadata}
                </p>

                {data.status === "COMPLETED" && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => void handleCopy(data.analysis ?? "")}
                    className="ml-auto min-h-10 cursor-pointer gap-2 px-4 2xl:min-h-11 2xl:text-base"
                  >
                    {copied ? (
                      <Check aria-hidden="true" className="size-4 shrink-0" />
                    ) : (
                      <Copy aria-hidden="true" className="size-4 shrink-0" />
                    )}
                    <span aria-live="polite">
                      {copied ? COPIED_LABEL : COPY_LABEL}
                    </span>
                  </Button>
                )}
              </div>
            </>
          )}
        </header>

        <div className="px-6 py-6 2xl:px-10 2xl:py-8">
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
            {query.isError && (
              <p
                role="alert"
                className="py-8 text-center text-base leading-6 text-text-primary 2xl:text-lg"
              >
                {errorMessage}
              </p>
            )}

            {query.isPending && (
              <div role="status">
                <span className="sr-only">{LOADING_LABEL}</span>
                <ReadingSkeleton />
              </div>
            )}

            {data?.status === "COMPLETED" && (
              <>
                {data.truncated && (
                  <p className="flex items-start gap-3 rounded-xl border border-highlight bg-highlight/20 p-4 text-sm leading-6 text-text-primary 2xl:text-base">
                    <CircleAlert
                      aria-hidden="true"
                      className="mt-0.5 size-5 shrink-0"
                    />
                    {TRUNCATED_MESSAGE}
                  </p>
                )}

                <div
                  role="region"
                  aria-label={MODAL_TITLE}
                  tabIndex={0}
                  className={cn(
                    "font-display text-lg leading-8 whitespace-pre-wrap",
                    "wrap-break-word text-text-primary 2xl:text-xl 2xl:leading-9",
                    "rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4",
                    "focus-visible:outline-primary",
                  )}
                >
                  {data.analysis ?? ""}
                </div>
              </>
            )}

            {data?.status === "FAILED" && (
              <AnalysisFailureBlock
                errorCode={data.errorCode}
                isRetrying={isRetrying}
                onRetry={handleRetry}
              />
            )}

            {data?.status === "PROCESSING" && (
              <div role="status" className="flex flex-col gap-5">
                <p className="text-base leading-6 text-text-secondary 2xl:text-lg">
                  {PROCESSING_MESSAGE}
                </p>
                <ReadingSkeleton />
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
