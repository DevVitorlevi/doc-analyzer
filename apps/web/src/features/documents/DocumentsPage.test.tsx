import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "@/test/server";
import { renderWithProviders, screen, userEvent } from "@/test/test-utils";

import DocumentsPage from "./DocumentsPage";

const API_URL = "http://localhost:3333";
const EMPTY_TITLE = "Você ainda não tem documentos";
const EMPTY_DESCRIPTION =
  "Arraste um arquivo para cá ou escolha no computador.";
const EMPTY_FORMATS = "PDF, DOCX ou TXT, até 10 MB.";
const ERROR_MESSAGE = "Não foi possível carregar seus documentos.";

const documentListItem = {
  id: "00000000-0000-4000-8000-000000000001",
  title: "Contrato",
  createdAt: "2026-11-19T12:00:00.000Z",
  sizeBytes: 34816,
  mimeType: "application/pdf",
  status: "COMPLETED",
};

const secondDocumentListItem = {
  ...documentListItem,
  id: "00000000-0000-4000-8000-000000000003",
  title: "Parecer",
};

describe("DocumentsPage", () => {
  it("exibe o título e mostra loading em vez do estado vazio durante o carregamento", async () => {
    let releaseRequest!: () => void;

    const requestGate = new Promise<void>((resolve) => {
      releaseRequest = resolve;
    });

    server.use(
      http.get(`${API_URL}/documents`, async () => {
        await requestGate;
        return HttpResponse.json([]);
      }),
    );

    renderWithProviders(<DocumentsPage />);

    expect(
      screen.getByRole("heading", { name: "Documentos" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Carregando documentos...",
    );
    expect(
      screen.queryByRole("heading", { name: EMPTY_TITLE }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Adicionar documento" }),
    ).not.toBeInTheDocument();

    releaseRequest();

    expect(
      await screen.findByRole("heading", { name: EMPTY_TITLE }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("exibe o estado vazio com os textos aprovados e a ação de adicionar", async () => {
    renderWithProviders(<DocumentsPage />);

    expect(
      await screen.findByRole("heading", { name: EMPTY_TITLE }),
    ).toBeInTheDocument();
    expect(screen.getByText(EMPTY_DESCRIPTION)).toBeInTheDocument();
    expect(screen.getByText(EMPTY_FORMATS)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Escolher arquivo" }),
    ).toBeEnabled();
    expect(
      screen.getByRole("button", { name: "Adicionar documento" }),
    ).toBeEnabled();
    expect(
      screen.queryByRole("list", { name: "Lista de documentos" }),
    ).not.toBeInTheDocument();
  });

  it("exibe erro sem texto do servidor e refaz a consulta ao tentar novamente", async () => {
    const user = userEvent.setup();

    server.use(
      http.get(
        `${API_URL}/documents`,
        () =>
          HttpResponse.json(
            {
              error: {
                code: "INTERNAL_ERROR",
                message: "detalhe técnico do servidor",
              },
            },
            { status: 500 },
          ),
        { once: true },
      ),
    );

    renderWithProviders(<DocumentsPage />);

    expect(await screen.findByRole("alert")).toHaveTextContent(ERROR_MESSAGE);
    expect(
      screen.queryByText("detalhe técnico do servidor"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: EMPTY_TITLE }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(
      await screen.findByRole("heading", { name: EMPTY_TITLE }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("exibe a grade e o contador no singular quando há um documento", async () => {
    server.use(
      http.get(`${API_URL}/documents`, () =>
        HttpResponse.json([documentListItem]),
      ),
    );

    renderWithProviders(<DocumentsPage />);

    expect(await screen.findByText("1 Documento")).toBeInTheDocument();
    expect(
      screen.getByRole("list", { name: "Lista de documentos" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Contrato")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Adicionar documento" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: EMPTY_TITLE }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("pluraliza o contador e renderiza um card por documento", async () => {
    server.use(
      http.get(`${API_URL}/documents`, () =>
        HttpResponse.json([documentListItem, secondDocumentListItem]),
      ),
    );

    renderWithProviders(<DocumentsPage />);

    expect(await screen.findByText("2 Documentos")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("seleciona e desseleciona documentos e atualiza o chip de seleção", async () => {
    const user = userEvent.setup();

    server.use(
      http.get(`${API_URL}/documents`, () =>
        HttpResponse.json([documentListItem, secondDocumentListItem]),
      ),
    );

    renderWithProviders(<DocumentsPage />);

    expect(await screen.findByText("2 Documentos")).toBeInTheDocument();
    expect(
      screen.queryByText(/selecionado/),
    ).not.toBeInTheDocument();

    const contrato = screen.getByRole("checkbox", { name: "Selecionar Contrato" });
    const parecer = screen.getByRole("checkbox", { name: "Selecionar Parecer" });

    await user.click(contrato);

    expect(contrato).toBeChecked();
    expect(parecer).not.toBeChecked();
    expect(
      screen.getByText("1 documento selecionado"),
    ).toBeInTheDocument();

    await user.click(parecer);

    expect(
      screen.getByText("2 documentos selecionados"),
    ).toBeInTheDocument();

    await user.click(contrato);
    await user.click(parecer);

    expect(
      screen.queryByText(/selecionado/),
    ).not.toBeInTheDocument();
  });

  it("com vários selecionados oferece excluir e limpar seleção", async () => {
    const user = userEvent.setup();

    server.use(
      http.get(`${API_URL}/documents`, () =>
        HttpResponse.json([documentListItem, secondDocumentListItem]),
      ),
    );

    renderWithProviders(<DocumentsPage />);

    await user.click(
      await screen.findByRole("checkbox", { name: "Selecionar Contrato" }),
    );
    await user.click(screen.getByRole("checkbox", { name: "Selecionar Parecer" }));

    expect(screen.getByText("2 documentos selecionados")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Excluir" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Limpar seleção" }));

    expect(screen.queryByText(/selecionado/)).not.toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "Selecionar Contrato" }),
    ).not.toBeChecked();
  });
});
