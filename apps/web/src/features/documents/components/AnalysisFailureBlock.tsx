import { CircleAlert, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getErrorMessage, type ProcessingErrorCode } from "@/lib/errors";
import { cn } from "@/lib/utils";

const RETRY_LABEL = "Tentar novamente";
const RETRYING_LABEL = "Analisando…";

interface AnalysisFailureBlockProps {
  errorCode: ProcessingErrorCode | null;
  isRetrying: boolean;
  onRetry: () => void;
}

export default function AnalysisFailureBlock({
  errorCode,
  isRetrying,
  onRetry,
}: AnalysisFailureBlockProps) {
  return (
    <div
      role="alert"
      aria-busy={isRetrying}
      className="flex flex-col items-start gap-4 rounded-xl border border-error/30 bg-error/5 p-5"
    >
      <div className="flex items-start gap-3">
        <CircleAlert
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-error"
        />
        <p className="text-base leading-6 text-text-primary 2xl:text-lg">
          {getErrorMessage(errorCode ?? "INTERNAL_ERROR")}
        </p>
      </div>

      <Button
        type="button"
        aria-disabled={isRetrying}
        className={cn(
          "min-h-11 cursor-pointer gap-2 px-5 2xl:min-h-12 2xl:text-base",
          "aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed",
          "aria-disabled:opacity-(--disabled-opacity)",
        )}
        onClick={() => {
          if (!isRetrying) {
            onRetry();
          }
        }}
      >
        {isRetrying && (
          <LoaderCircle
            aria-hidden="true"
            className="size-4 shrink-0 motion-safe:animate-spin"
            strokeWidth={2}
          />
        )}
        {isRetrying ? RETRYING_LABEL : RETRY_LABEL}
      </Button>
    </div>
  );
}
