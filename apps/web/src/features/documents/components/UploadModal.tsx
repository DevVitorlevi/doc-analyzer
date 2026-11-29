import { useRef, useState, type RefObject } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useUploadDocument } from "../queries";
import { notifyUploadError, notifyUploadResult } from "../upload-feedback";
import type { UploadFormValues } from "../utils/upload-form";

import UploadForm from "./UploadForm";

const MODAL_TITLE = "Novo documento";
const MODAL_DESCRIPTION =
  "Diga o que a IA deve procurar. Escolha uma sugestão ou escreva do seu jeito.";

interface UploadModalProps {
  file: File | null;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLElement | null>;
}

export default function UploadModal({
  file,
  onClose,
  returnFocusRef,
}: UploadModalProps) {
  const [displayedFile, setDisplayedFile] = useState<File | null>(file);
  const submittingRef = useRef(false);
  const upload = useUploadDocument();
  const isUploading = upload.isPending;

  if (file !== null && file !== displayedFile) {
    setDisplayedFile(file);
  }

  function handleSubmit(values: UploadFormValues) {
    if (displayedFile === null || submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    upload.mutate(
      { ...values, file: displayedFile },
      {
        onSuccess: (document) => {
          notifyUploadResult(document);
          onClose();
        },
        onError: notifyUploadError,
        onSettled: () => {
          submittingRef.current = false;
        },
      },
    );
  }

  return (
    <Dialog
      open={file !== null}
      onOpenChange={(open) => {
        if (!open && !isUploading) {
          onClose();
        }
      }}
    >
      <DialogContent
        closeDisabled={isUploading}
        className="max-w-136 p-6 2xl:max-w-160 2xl:p-8"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocusRef.current?.focus();
        }}
      >
        <DialogHeader className="min-h-0 flex-col items-start gap-1 pb-5">
          <DialogTitle className="font-display text-2xl font-medium text-text-primary 2xl:text-3xl">
            {MODAL_TITLE}
          </DialogTitle>
          <DialogDescription className="text-sm text-text-secondary 2xl:text-base">
            {MODAL_DESCRIPTION}
          </DialogDescription>
        </DialogHeader>

        {displayedFile !== null && (
          <UploadForm
            file={displayedFile}
            isSubmitting={isUploading}
            onSubmit={handleSubmit}
            onCancel={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
