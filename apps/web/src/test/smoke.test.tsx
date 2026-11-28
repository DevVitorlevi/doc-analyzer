import { describe, expect, it } from "vitest";
import { renderWithProviders, screen } from "./test-utils";

describe("infraestrutura de testes", () => {
  it("renderiza um componente React", () => {
    renderWithProviders(
      <main>
        <h1>Doc Analyzer</h1>
      </main>,
    );

    expect(
      screen.getByRole("heading", { name: "Doc Analyzer" }),
    ).toBeInTheDocument();
  });
});
