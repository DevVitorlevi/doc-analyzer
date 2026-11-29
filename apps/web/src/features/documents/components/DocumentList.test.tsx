import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { DocumentListItem } from "../types";

import DocumentList from "./DocumentList";

function makeItem(
  id: string,
  title: string,
  status: DocumentListItem["status"] = "COMPLETED",
): DocumentListItem {
  return {
    id,
    title,
    status,
    createdAt: "2026-11-19T12:00:00.000Z",
    sizeBytes: 34816,
    mimeType: "application/pdf",
  };
}

const documents = [
  makeItem("1", "Contrato"),
  makeItem("2", "Parecer", "PROCESSING"),
  makeItem("3", "Petição", "FAILED"),
];

function renderList(selectedIds: string[] = []) {
  const onToggle = vi.fn();
  const onToggleAll = vi.fn();
  const onOpen = vi.fn();

  render(
    <DocumentList
      documents={documents}
      selectedIds={new Set(selectedIds)}
      onToggle={onToggle}
      onToggleAll={onToggleAll}
      onOpen={onOpen}
    />,
  );

  return { onToggle, onToggleAll, onOpen };
}

describe("DocumentList", () => {
  it("lista cada documento com título, tamanho, data e selo de status", () => {
    renderList();

    expect(
      screen.getByRole("list", { name: "Lista de documentos" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(
      screen.getByRole("button", { name: "Contrato" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("34 KB").length).toBeGreaterThan(0);
    expect(screen.getByText("Concluído")).toBeInTheDocument();
    expect(screen.getByText("Processando")).toBeInTheDocument();
    expect(screen.getByText("Falhou")).toBeInTheDocument();
  });

  it("abre a análise ao clicar no título", async () => {
    const user = userEvent.setup();
    const { onOpen, onToggle } = renderList();

    await user.click(screen.getByRole("button", { name: "Parecer" }));

    expect(onOpen).toHaveBeenCalledWith("2");
    expect(onToggle).not.toHaveBeenCalled();
  });

  it("seleciona pelo checkbox sem abrir a análise", async () => {
    const user = userEvent.setup();
    const { onOpen, onToggle } = renderList();

    await user.click(
      screen.getByRole("checkbox", { name: "Selecionar Contrato" }),
    );

    expect(onToggle).toHaveBeenCalledWith("1");
    expect(onOpen).not.toHaveBeenCalled();
  });

  it("reflete a seleção no estado marcado dos checkboxes", () => {
    renderList(["2"]);

    expect(
      screen.getByRole("checkbox", { name: "Selecionar Parecer" }),
    ).toBeChecked();
    expect(
      screen.getByRole("checkbox", { name: "Selecionar Contrato" }),
    ).not.toBeChecked();
  });

  it("o checkbox de cabeçalho seleciona todos e fica indeterminado com seleção parcial", async () => {
    const user = userEvent.setup();
    const { onToggleAll } = renderList(["1"]);

    const selectAll = screen.getByRole("checkbox", {
      name: "Selecionar todos os documentos",
    });

    expect(selectAll).not.toBeChecked();
    expect((selectAll as HTMLInputElement).indeterminate).toBe(true);

    await user.click(selectAll);

    expect(onToggleAll).toHaveBeenCalledTimes(1);
  });
});
