import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import SelectionBar from "./SelectionBar";

function renderBar(selectedCount: number) {
  const onDelete = vi.fn();
  const onClear = vi.fn();

  render(
    <SelectionBar
      selectedCount={selectedCount}
      onDelete={onDelete}
      onClear={onClear}
    />,
  );

  return { onDelete, onClear };
}

describe("SelectionBar", () => {
  it("não renderiza nada sem documentos selecionados", () => {
    const { container } = render(
      <SelectionBar selectedCount={0} onDelete={vi.fn()} onClear={vi.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("usa o singular com 1 documento selecionado", () => {
    renderBar(1);

    expect(screen.getByText("1 documento selecionado")).toBeInTheDocument();
  });

  it("usa o plural com 2 ou mais documentos selecionados", () => {
    renderBar(2);

    expect(screen.getByText("2 documentos selecionados")).toBeInTheDocument();
  });

  it("oferece as ações diretamente, sem submenu", () => {
    renderBar(2);

    expect(
      screen.getByRole("toolbar", { name: "Ações da seleção" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Excluir" })).toBeEnabled();
    expect(
      screen.getByRole("button", { name: "Limpar seleção" }),
    ).toBeEnabled();
    expect(screen.queryByRole("menuitem")).not.toBeInTheDocument();
  });

  it("aciona onDelete ao clicar em Excluir", async () => {
    const user = userEvent.setup();
    const { onDelete, onClear } = renderBar(1);

    await user.click(screen.getByRole("button", { name: "Excluir" }));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onClear).not.toHaveBeenCalled();
  });

  it("aciona onClear ao clicar em Limpar seleção", async () => {
    const user = userEvent.setup();
    const { onDelete, onClear } = renderBar(3);

    await user.click(screen.getByRole("button", { name: "Limpar seleção" }));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
  });
});
