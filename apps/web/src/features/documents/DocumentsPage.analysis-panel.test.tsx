import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "@/test/server";
import {
  renderWithProviders,
  screen,
  userEvent,
  within,
} from "@/test/test-utils";

import DocumentsPage from "./DocumentsPage";

const API_URL = "http://localhost:3333";
const DOCUMENT_ID = "00000000-0000-4000-8000-000000000010";

const listItem = {
  id: DOCUMENT_ID,
  title: "Contrato de locação",
  createdAt: "2026-11-19T12:00:00.000Z",
  sizeBytes: 34816,
  mimeType: "application/pdf",
  status: "COMPLETED",
};

const detail = {
  ...listItem,
  instruction: "INSTRUCAO-SECRETA",
  analysis: "Primeiro ponto\nSegundo ponto",
  truncated: false,
  errorCode: null,
  errorMessage: null,
  originalName: "contrato.pdf",
  fileUrl: "https://example.com/contrato.pdf",
};

async function openPanel(overrides: Record<string, unknown> = {}) {
  const user = userEvent.setup();

  server.use(
    http.get(`${API_URL}/documents`, () => HttpResponse.json([listItem])),
    http.get(`${API_URL}/documents/${DOCUMENT_ID}`, () =>
      HttpResponse.json({ ...detail, ...overrides }),
    ),
  );
  renderWithProviders(<DocumentsPage />);

  await user.click(await screen.findByRole("button", { name: /Contrato/ }));

  const dialog = await screen.findByRole("dialog", { name: "Análise da IA" });

  await within(dialog).findByRole("heading", { name: "Contrato de locação" });

  return { user, dialog };
}

describe("DocumentsPage — painel de análise", () => {
  it("mostra o selo de status e os metadados do documento", async () => {
    const { dialog } = await openPanel();

    expect(within(dialog).getByText("Concluído")).toBeInTheDocument();
    expect(
      within(dialog).getByText(/PDF · 34 KB · 19\/11\/2026/),
    ).toBeInTheDocument();
  });

  it("copia a análise e confirma com 'Copiado'", async () => {
    const { user, dialog } = await openPanel();

    await user.click(
      within(dialog).getByRole("button", { name: "Copiar análise" }),
    );

    expect(
      await within(dialog).findByRole("button", { name: "Copiado" }),
    ).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(
      "Primeiro ponto\nSegundo ponto",
    );
  });

  it("avisa quando só parte do texto do documento foi analisada", async () => {
    const { dialog } = await openPanel({ truncated: true });

    expect(
      within(dialog).getByText(
        "Documento extenso: a análise considerou apenas parte do texto.",
      ),
    ).toBeInTheDocument();
  });

  it("não mostra o aviso de documento extenso quando não foi cortado", async () => {
    const { dialog } = await openPanel({ truncated: false });

    expect(
      within(dialog).queryByText(/Documento extenso/),
    ).not.toBeInTheDocument();
  });

  it("em processamento explica que dá para fechar e será avisado", async () => {
    const { dialog } = await openPanel({
      status: "PROCESSING",
      analysis: null,
    });

    expect(within(dialog).getByText("Processando")).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Você pode fechar esta janela/),
    ).toBeInTheDocument();
    expect(
      within(dialog).queryByRole("button", { name: "Copiar análise" }),
    ).not.toBeInTheDocument();
  });
});
