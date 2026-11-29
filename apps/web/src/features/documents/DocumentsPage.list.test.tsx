import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "@/test/server";
import { renderWithProviders, screen, userEvent } from "@/test/test-utils";

import DocumentsPage from "./DocumentsPage";

const API_URL = "http://localhost:3333";

function makeItem(
  index: number,
  title: string,
  status: "COMPLETED" | "PROCESSING" | "FAILED" = "COMPLETED",
) {
  return {
    id: `00000000-0000-4000-8000-00000000010${index}`,
    title,
    createdAt: "2026-11-19T12:00:00.000Z",
    sizeBytes: 34816,
    mimeType: "application/pdf",
    status,
  };
}

const fiveDocuments = [
  makeItem(1, "Contrato de locação"),
  makeItem(2, "Contrato de prestação"),
  makeItem(3, "Parecer jurídico", "PROCESSING"),
  makeItem(4, "Petição inicial", "FAILED"),
  makeItem(5, "Procuração"),
];

function mockDocuments(items: unknown[]) {
  server.use(http.get(`${API_URL}/documents`, () => HttpResponse.json(items)));
}

describe("DocumentsPage — lista, busca e filtros", () => {
  it("não mostra busca nem filtros com poucos documentos", async () => {
    mockDocuments(fiveDocuments.slice(0, 4));
    renderWithProviders(<DocumentsPage />);

    await screen.findByRole("list", { name: "Lista de documentos" });

    expect(
      screen.queryByRole("searchbox", { name: "Buscar documentos" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^Todos/ }),
    ).not.toBeInTheDocument();
  });

  it("filtra por título ignorando acentos e maiúsculas", async () => {
    const user = userEvent.setup();

    mockDocuments(fiveDocuments);
    renderWithProviders(<DocumentsPage />);

    await user.type(
      await screen.findByRole("searchbox", { name: "Buscar documentos" }),
      "LOCACAO",
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: "Contrato de locação" }),
    ).toBeInTheDocument();
  });

  it("filtra por status e mostra a contagem em cada filtro", async () => {
    const user = userEvent.setup();

    mockDocuments(fiveDocuments);
    renderWithProviders(<DocumentsPage />);

    expect(
      await screen.findByRole("button", { name: "Todos 5" }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Falharam 1" }));

    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: "Petição inicial" }),
    ).toBeInTheDocument();
  });

  it("mostra o estado sem resultados e permite limpar os filtros", async () => {
    const user = userEvent.setup();

    mockDocuments(fiveDocuments);
    renderWithProviders(<DocumentsPage />);

    await user.type(
      await screen.findByRole("searchbox", { name: "Buscar documentos" }),
      "inexistente",
    );

    expect(screen.getByText("Nenhum documento encontrado")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));

    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });

  it("seleciona todos os documentos visíveis pelo checkbox do cabeçalho", async () => {
    const user = userEvent.setup();

    mockDocuments(fiveDocuments);
    renderWithProviders(<DocumentsPage />);

    await user.type(
      await screen.findByRole("searchbox", { name: "Buscar documentos" }),
      "contrato",
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Selecionar todos os documentos" }),
    );

    expect(screen.getByText("2 documentos selecionados")).toBeInTheDocument();
  });

  it("a seleção em massa ignora documentos escondidos pelo filtro", async () => {
    const user = userEvent.setup();

    mockDocuments(fiveDocuments);
    renderWithProviders(<DocumentsPage />);

    await user.click(
      await screen.findByRole("checkbox", {
        name: "Selecionar Parecer jurídico",
      }),
    );
    await user.type(
      screen.getByRole("searchbox", { name: "Buscar documentos" }),
      "contrato",
    );

    expect(screen.queryByText(/selecionado/)).not.toBeInTheDocument();
  });
});
