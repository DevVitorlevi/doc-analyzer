import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import UploadForm from "./UploadForm";

const INSTRUCTION_LABEL = "O que você quer saber?";

function renderForm(overrides: Partial<{ isSubmitting: boolean }> = {}) {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();
  const file = new File(["conteudo"], "contrato.txt", { type: "text/plain" });

  render(
    <UploadForm
      file={file}
      isSubmitting={overrides.isSubmitting ?? false}
      onSubmit={onSubmit}
      onCancel={onCancel}
    />,
  );

  return { onSubmit, onCancel };
}

describe("UploadForm", () => {
  it("preenche a instrução ao clicar numa sugestão", async () => {
    const user = userEvent.setup();

    renderForm();

    await user.click(
      screen.getByRole("button", { name: "Resumir pontos principais" }),
    );

    expect(screen.getByLabelText(INSTRUCTION_LABEL)).toHaveValue(
      "Resuma os pontos principais do documento.",
    );
    expect(screen.getByLabelText(INSTRUCTION_LABEL)).toHaveFocus();
  });

  it("acrescenta a sugestão em nova linha quando já há texto", async () => {
    const user = userEvent.setup();

    renderForm();

    await user.type(screen.getByLabelText(INSTRUCTION_LABEL), "Meu texto");
    await user.click(
      screen.getByRole("button", { name: "Extrair prazos e valores" }),
    );

    expect(screen.getByLabelText(INSTRUCTION_LABEL)).toHaveValue(
      "Meu texto\nListe todos os prazos e valores citados no documento.",
    );
  });

  it("só mostra o contador perto do limite de caracteres", async () => {
    const user = userEvent.setup();

    renderForm();

    const field = screen.getByLabelText(INSTRUCTION_LABEL);

    await user.type(field, "curto");
    expect(screen.queryByText(/\/2000/)).not.toBeInTheDocument();

    await user.clear(field);
    await user.click(field);
    await user.paste("a".repeat(1700));

    expect(screen.getByText("1700/2000")).toBeInTheDocument();
  });

  it("envia com Ctrl+Enter no campo de instrução", async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    await user.type(screen.getByLabelText(INSTRUCTION_LABEL), "Resuma");
    await user.keyboard("{Control>}{Enter}{/Control}");

    expect(onSubmit).toHaveBeenCalledWith({
      title: "contrato.txt",
      instruction: "Resuma",
    });
  });

  it("mostra o erro e não envia sem instrução", async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    await user.click(
      screen.getByRole("button", { name: "Analisar documento" }),
    );

    expect(screen.getByText("Informe uma instrução.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("aciona onCancel ao clicar em Cancelar", async () => {
    const user = userEvent.setup();
    const { onCancel } = renderForm();

    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("durante o envio desabilita os campos e explica a espera", () => {
    renderForm({ isSubmitting: true });

    expect(screen.getByLabelText(INSTRUCTION_LABEL)).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Resumir pontos principais" }),
    ).toBeDisabled();
    expect(
      screen.getByText(
        "Analisando seu documento. Isso pode levar alguns instantes.",
      ),
    ).toBeInTheDocument();
  });
});
