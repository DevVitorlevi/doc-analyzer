import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "./alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./dialog";

function expectTransitions(content: Element | null, overlay: Element | null) {
  expect(content?.className).toContain("data-[state=open]:animate-dialog-in");
  expect(content?.className).toContain(
    "data-[state=closed]:animate-dialog-out",
  );
  expect(overlay?.className).toContain("data-[state=open]:animate-overlay-in");
  expect(overlay?.className).toContain(
    "data-[state=closed]:animate-overlay-out",
  );
}

describe("transições de modais", () => {
  it("Dialog anima abertura e fechamento (painel e fundo)", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Título</DialogTitle>
          <DialogDescription>Descrição</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    expectTransitions(
      document.querySelector('[role="dialog"]'),
      document.querySelector(
        '[data-state="open"][class*="animate-overlay-in"]',
      ),
    );
  });

  it("Dialog em painel lateral desliza ao abrir e ao fechar", () => {
    render(
      <Dialog open>
        <DialogContent side="right">
          <DialogTitle>Título</DialogTitle>
          <DialogDescription>Descrição</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    const panel = document.querySelector('[role="dialog"]');

    expect(panel?.className).toContain("data-[state=open]:animate-drawer-in");
    expect(panel?.className).toContain("data-[state=closed]:animate-drawer-out");
  });

  it("AlertDialog anima abertura e fechamento (painel e fundo)", () => {
    render(
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>Título</AlertDialogTitle>
          <AlertDialogDescription>Descrição</AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>,
    );

    expectTransitions(
      document.querySelector('[role="alertdialog"]'),
      document.querySelector(
        '[data-state="open"][class*="animate-overlay-in"]',
      ),
    );
  });
});
