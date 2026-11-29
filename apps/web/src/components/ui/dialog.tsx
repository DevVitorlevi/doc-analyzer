import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogPortal = DialogPrimitive.Portal;
export const DialogClose = DialogPrimitive.Close;

export type DialogOverlayProps = ComponentProps<typeof DialogPrimitive.Overlay>;

export function DialogOverlay({ className, ...props }: DialogOverlayProps) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        [
          "fixed inset-0 z-(--z-index-modal-scrim)",
          "bg-(--color-modal-scrim)",
          "motion-safe:data-[state=open]:animate-overlay-in",
          "motion-safe:data-[state=closed]:animate-overlay-out",
        ],
        className,
      )}
      {...props}
    />
  );
}

export type DialogSide = "center" | "right";

export type DialogContentProps = ComponentProps<
  typeof DialogPrimitive.Content
> & {
  closeDisabled?: boolean;
  /** "center" = janela no meio; "right" = painel lateral que desliza da direita. */
  side?: DialogSide;
};

const SIDE_CLASSES: Record<DialogSide, string[]> = {
  center: [
    "fixed left-1/2 top-1/2",
    "z-(--z-index-modal)",
    "w-[calc(100%-2rem)] max-w-120",
    "max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain",
    "-translate-x-1/2 -translate-y-1/2",
    "rounded-(--radius-dialog)",
    "border border-border",
    "bg-surface-white",
    "p-4 text-text-primary",
    "shadow-(--shadow-overlay-panel)",
    "outline-none",
    "motion-safe:data-[state=open]:animate-dialog-in",
    "motion-safe:data-[state=closed]:animate-dialog-out",
  ],
  right: [
    "fixed right-0 top-0",
    "z-(--z-index-modal)",
    "h-dvh w-full sm:max-w-160 2xl:max-w-3xl overflow-y-auto overscroll-contain",
    "border-l border-border",
    "bg-surface-white text-text-primary",
    "shadow-(--shadow-overlay-panel)",
    "outline-none",
    "motion-safe:data-[state=open]:animate-drawer-in",
    "motion-safe:data-[state=closed]:animate-drawer-out",
  ],
};

export function DialogContent({
  className,
  children,
  closeDisabled = false,
  side = "center",
  ...props
}: DialogContentProps) {
  return (
    <DialogPortal>
      <DialogOverlay />

      <DialogPrimitive.Content
        className={cn(SIDE_CLASSES[side], className)}
        {...props}
      >
        {children}

        <DialogPrimitive.Close
          aria-label="Fechar"
          disabled={closeDisabled}
          className={cn([
            "absolute right-2 top-2",
            "inline-flex size-9 items-center justify-center",
            "rounded-md",
            "text-text-secondary",
            "transition-colors duration-(--interaction-transition-duration)",
            "hover:bg-(--color-control-hover)",
            "active:bg-(--color-control-active)",
            "focus-visible:outline-2",
            "focus-visible:outline-offset-2",
            "focus-visible:outline-(--color-primary-action)",
            "disabled:pointer-events-none",
            "disabled:opacity-(--disabled-opacity)",
            "motion-reduce:transition-none",
          ])}
        >
          <X size={20} strokeWidth={2} aria-hidden="true" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

export type DialogHeaderProps = ComponentProps<"div">;

export function DialogHeader({ className, ...props }: DialogHeaderProps) {
  return (
    <div
      className={cn("flex min-h-13 items-center gap-4 pb-4 pr-10", className)}
      {...props}
    />
  );
}

export type DialogFooterProps = ComponentProps<"div">;

export function DialogFooter({ className, ...props }: DialogFooterProps) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;
