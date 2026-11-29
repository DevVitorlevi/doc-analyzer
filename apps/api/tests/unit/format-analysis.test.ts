import { describe, expect, it } from "vitest";
import { formatAnalysisText } from "@/integrations/ai/format-analysis";

describe("formatAnalysisText", () => {
  it("removes bold markers and converts bullets to •", () => {
    const raw = [
      "* **Identificação do Documento:** Lista de exercícios.",
      "* **Estrutura da Lista:** Três blocos.",
    ].join("\n");

    expect(formatAnalysisText(raw)).toBe(
      [
        "• Identificação do Documento: Lista de exercícios.",
        "• Estrutura da Lista: Três blocos.",
      ].join("\n"),
    );
  });

  it("uses – for nested items and keeps numbered lists", () => {
    const raw = ["* Blocos:", "  1. **Bloco 1:** domínio", "  - subitem"].join(
      "\n",
    );

    expect(formatAnalysisText(raw)).toBe(
      ["• Blocos:", "  1. Bloco 1: domínio", "  – subitem"].join("\n"),
    );
  });

  it("removes headings, rules, inline code and italics", () => {
    const raw = "## Resumo\n---\nUm *destaque* e `código`.";

    expect(formatAnalysisText(raw)).toBe("Resumo\n\nUm destaque e código.");
  });

  it("converts LaTeX into readable symbols", () => {
    const raw =
      "Domínio $D(f)$ em $\\mathbb{R}$, imagem $Im(f)$ e $x^{2} \\leq \\sqrt{9}$.";

    expect(formatAnalysisText(raw)).toBe(
      "Domínio D(f) em ℝ, imagem Im(f) e x^(2) ≤ √(9).",
    );
  });

  it("does not touch currency values", () => {
    const raw = "Custa R$ 100 ou US$ 20, e o outro $5 e $6.";

    expect(formatAnalysisText(raw)).toBe(raw);
  });

  it("keeps multiplication asterisks between numbers", () => {
    expect(formatAnalysisText("2 * 3 * 4 = 24")).toBe("2 * 3 * 4 = 24");
  });
});
