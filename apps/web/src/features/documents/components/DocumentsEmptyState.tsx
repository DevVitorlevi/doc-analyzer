import { FileUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MAX_FILE_SIZE_MB } from "@/features/documents/utils/file-validation";

interface DocumentsEmptyStateProps {
  isDragActive?: boolean;
  onChooseFile: () => void;
}

export default function DocumentsEmptyState({
  isDragActive = false,
  onChooseFile,
}: DocumentsEmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-12 text-center">
      <div
        aria-hidden="true"
        className={[
          "flex size-16 items-center justify-center rounded-full 2xl:size-20",
          "transition-colors duration-(--interaction-transition-duration)",
          "motion-reduce:transition-none",
          isDragActive ? "bg-primary text-white" : "bg-primary/10 text-primary",
        ].join(" ")}
      >
        <FileUp className="size-8 2xl:size-10" strokeWidth={1.75} />
      </div>

      <div className="flex max-w-md flex-col gap-2 2xl:max-w-lg">
        <h2 className="font-display text-2xl font-medium text-text-primary 2xl:text-3xl">
          Você ainda não tem documentos
        </h2>

        <p className="text-base leading-6 text-text-secondary 2xl:text-lg 2xl:leading-7">
          {isDragActive
            ? "Solte o arquivo para continuar."
            : "Arraste um arquivo para cá ou escolha no computador."}
        </p>
      </div>

      <div className="flex flex-col items-center gap-3">
        <Button
          type="button"
          onClick={onChooseFile}
          className="min-h-11 cursor-pointer px-6 2xl:min-h-12 2xl:text-base"
        >
          Escolher arquivo
        </Button>

        <p className="text-sm text-text-secondary">
          {`PDF, DOCX ou TXT, até ${MAX_FILE_SIZE_MB}\u00a0MB.`}
        </p>
      </div>
    </div>
  );
}
