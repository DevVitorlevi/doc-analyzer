import { LoaderCircle } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  getDefaultTitle,
  INSTRUCTION_MAX_LENGTH,
  validateUploadForm,
  type UploadFormValues,
} from "../utils/upload-form";

import FilePreviewBlock from "./FilePreviewBlock";

const TITLE_LABEL = "Título";
const TITLE_PLACEHOLDER = "Nome do documento…";
const INSTRUCTION_LABEL = "O que você quer saber?";
const INSTRUCTION_PLACEHOLDER =
  "Ex.: liste os prazos, os valores e as obrigações de cada parte…";
const SUGGESTIONS_LABEL = "Sugestões de instrução";
const SUBMIT_LABEL = "Analisar documento";
const SUBMITTING_LABEL = "Analisando…";
const SUBMITTING_HINT =
  "Analisando seu documento. Isso pode levar alguns instantes.";
const CANCEL_LABEL = "Cancelar";
const COUNTER_VISIBLE_FROM = Math.floor(INSTRUCTION_MAX_LENGTH * 0.8);

const SUGGESTIONS = [
  {
    label: "Resumir pontos principais",
    text: "Resuma os pontos principais do documento.",
  },
  {
    label: "Extrair prazos e valores",
    text: "Liste todos os prazos e valores citados no documento.",
  },
  {
    label: "Apontar riscos",
    text: "Aponte riscos, pendências e pontos que exigem atenção.",
  },
] as const;

const LABEL_CLASS = "text-sm font-medium text-text-primary 2xl:text-base";
const ERROR_CLASS = "text-sm text-error 2xl:text-base";
const FIELD_CLASS = [
  "w-full rounded-lg border border-border bg-surface-white px-3",
  "text-base text-text-primary placeholder:text-text-secondary",
  "focus-visible:outline-2 focus-visible:outline-primary",
  "aria-invalid:border-error",
  "disabled:cursor-not-allowed disabled:opacity-(--disabled-opacity)",
].join(" ");

interface UploadFormProps {
  file: File;
  isSubmitting: boolean;
  onSubmit: (values: UploadFormValues) => void;
  onCancel: () => void;
}

export default function UploadForm({
  file,
  isSubmitting,
  onSubmit,
  onCancel,
}: UploadFormProps) {
  const titleId = useId();
  const titleErrorId = useId();
  const instructionId = useId();
  const instructionErrorId = useId();

  const titleRef = useRef<HTMLInputElement>(null);
  const instructionRef = useRef<HTMLTextAreaElement>(null);

  const [title, setTitle] = useState(() => getDefaultTitle(file.name));
  const [instruction, setInstruction] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const errors = submitted ? validateUploadForm({ title, instruction }) : {};
  const showCounter = instruction.length >= COUNTER_VISIBLE_FROM;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setSubmitted(true);

    const result = validateUploadForm({ title, instruction });

    if (result.title !== undefined) {
      titleRef.current?.focus();
      return;
    }

    if (result.instruction !== undefined) {
      instructionRef.current?.focus();
      return;
    }

    onSubmit({ title: title.trim(), instruction: instruction.trim() });
  }

  function applySuggestion(text: string) {
    setInstruction((current) => {
      const next =
        current.trim() === "" ? text : `${current.trimEnd()}\n${text}`;

      return next.slice(0, INSTRUCTION_MAX_LENGTH);
    });
    instructionRef.current?.focus();
  }

  function handleInstructionKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <form
      noValidate
      aria-busy={isSubmitting}
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 2xl:gap-6"
    >
      <FilePreviewBlock file={file} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor={titleId} className={LABEL_CLASS}>
          {TITLE_LABEL}
        </label>
        <input
          ref={titleRef}
          id={titleId}
          type="text"
          name="titulo"
          autoComplete="off"
          value={title}
          placeholder={TITLE_PLACEHOLDER}
          disabled={isSubmitting}
          aria-invalid={errors.title !== undefined}
          aria-describedby={
            errors.title !== undefined ? titleErrorId : undefined
          }
          onChange={(event) => setTitle(event.target.value)}
          className={cn(FIELD_CLASS, "min-h-11 2xl:min-h-12")}
        />
        {errors.title !== undefined && (
          <p id={titleErrorId} className={ERROR_CLASS}>
            {errors.title}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={instructionId} className={LABEL_CLASS}>
          {INSTRUCTION_LABEL}
        </label>

        <div
          role="group"
          aria-label={SUGGESTIONS_LABEL}
          className="flex flex-wrap gap-2"
        >
          {SUGGESTIONS.map(({ label, text }) => (
            <button
              key={label}
              type="button"
              disabled={isSubmitting}
              onClick={() => applySuggestion(text)}
              className={cn(
                "min-h-10 cursor-pointer rounded-full border border-border",
                "bg-surface-white px-3.5 text-sm font-medium text-text-secondary",
                "transition-colors duration-(--interaction-transition-duration)",
                "motion-reduce:transition-none",
                "hover:bg-preview hover:text-text-primary",
                "focus-visible:outline-2 focus-visible:outline-offset-2",
                "focus-visible:outline-primary",
                "disabled:cursor-not-allowed disabled:opacity-(--disabled-opacity)",
                "2xl:text-base",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <textarea
          ref={instructionRef}
          id={instructionId}
          name="instrucao"
          autoComplete="off"
          rows={4}
          value={instruction}
          placeholder={INSTRUCTION_PLACEHOLDER}
          disabled={isSubmitting}
          aria-invalid={errors.instruction !== undefined}
          aria-describedby={
            errors.instruction !== undefined ? instructionErrorId : undefined
          }
          className={cn(FIELD_CLASS, "min-h-28 resize-y py-2.5 2xl:min-h-32")}
          onChange={(event) => setInstruction(event.target.value)}
          onKeyDown={handleInstructionKeyDown}
        />

        {(errors.instruction !== undefined || showCounter) && (
          <div className="flex items-start justify-between gap-3">
            {errors.instruction !== undefined ? (
              <p id={instructionErrorId} className={ERROR_CLASS}>
                {errors.instruction}
              </p>
            ) : (
              <span />
            )}

            {showCounter && (
              <span
                className={cn(
                  "shrink-0 text-sm tabular-nums text-text-secondary",
                  instruction.length > INSTRUCTION_MAX_LENGTH && "text-error",
                )}
              >
                {instruction.length}/{INSTRUCTION_MAX_LENGTH}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p
          aria-live="polite"
          className="text-sm text-text-secondary empty:hidden sm:max-w-64"
        >
          {isSubmitting ? SUBMITTING_HINT : null}
        </p>

        <div className="flex flex-col-reverse gap-2 sm:ml-auto sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={onCancel}
            className="min-h-11 cursor-pointer px-5 2xl:min-h-12 2xl:text-base"
          >
            {CANCEL_LABEL}
          </Button>

          <Button
            type="submit"
            aria-disabled={isSubmitting}
            className={cn(
              "min-h-11 cursor-pointer gap-2 px-5 2xl:min-h-12 2xl:text-base",
              "aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed",
              "aria-disabled:opacity-(--disabled-opacity)",
            )}
          >
            {isSubmitting && (
              <LoaderCircle
                aria-hidden="true"
                className="size-4 shrink-0 motion-safe:animate-spin"
                strokeWidth={2}
              />
            )}
            {isSubmitting ? SUBMITTING_LABEL : SUBMIT_LABEL}
          </Button>
        </div>
      </div>
    </form>
  );
}
