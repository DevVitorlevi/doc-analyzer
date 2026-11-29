import { screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";

import AppShell from "./AppShell";

const userFixture = {
  id: "00000000-0000-4000-8000-000000000002",
  name: "Usuário de Teste",
  email: "usuario@example.com",
  picture: null,
};

vi.mock("@/features/auth/use-session", () => ({
  useSession: () => ({
    data: userFixture,
  }),
}));

describe("AppShell", () => {
  it("exibe a Sidebar e o conteúdo da rota", () => {
    renderWithProviders(
      <MemoryRouter initialEntries={["/app/documentos"]}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/app/documentos" element={<h1>Documentos</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Doc Analyzer")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Ir para o conteúdo" }),
    ).toHaveAttribute("href", "#conteudo");
    expect(screen.getByText("Usuário de Teste")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sair" })).toBeEnabled();

    expect(
      screen.getByRole("heading", { name: "Documentos" }),
    ).toBeInTheDocument();
  });
});
