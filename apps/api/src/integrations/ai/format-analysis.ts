const TOP_LEVEL_BULLET = "•";
const NESTED_BULLET = "–";
const NESTED_INDENT_MIN = 2;

const LATEX_SYMBOLS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\\mathbb\{R\}/g, "ℝ"],
  [/\\mathbb\{N\}/g, "ℕ"],
  [/\\mathbb\{Z\}/g, "ℤ"],
  [/\\mathbb\{Q\}/g, "ℚ"],
  [/\\mathbb\{C\}/g, "ℂ"],
  [/\\(?:leq?|leqslant)\b/g, "≤"],
  [/\\(?:geq?|geqslant)\b/g, "≥"],
  [/\\neq?\b/g, "≠"],
  [/\\approx\b/g, "≈"],
  [/\\infty\b/g, "∞"],
  [/\\in\b/g, "∈"],
  [/\\notin\b/g, "∉"],
  [/\\cdot\b/g, "·"],
  [/\\times\b/g, "×"],
  [/\\pm\b/g, "±"],
  [/\\(?:to|rightarrow)\b/g, "→"],
  [/\\Rightarrow\b/g, "⇒"],
  [/\\(?:Leftrightarrow|iff)\b/g, "⇔"],
  [/\\cup\b/g, "∪"],
  [/\\cap\b/g, "∩"],
  [/\\emptyset\b/g, "∅"],
  [/\\(?:left|right)\b\s?/g, ""],
  [/\\[{}]/g, ""],
  [/\\[,;:! ]/g, " "],
];

function simplifyLatex(expression: string): string {
  let result = expression
    .replace(/\\text(?:bf|it)?\{([^{}]*)\}/g, "$1")
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\[(\d+)\]\{([^{}]*)\}/g, "raiz de índice $1 de ($2)")
    .replace(/\\sqrt\{([^{}]*)\}/g, "√($1)")
    .replace(/\\log_\{([^{}]*)\}/g, "log_$1")
    .replace(/\^\{([^{}]*)\}/g, "^($1)")
    .replace(/_\{([^{}]*)\}/g, "_($1)");

  for (const [pattern, replacement] of LATEX_SYMBOLS) {
    result = result.replace(pattern, replacement);
  }

  return result.replace(/\s{2,}/g, " ").trim();
}

function stripLatexDelimiters(text: string): string {
  return text
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, inner: string) => simplifyLatex(inner))
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, inner: string) => simplifyLatex(inner))
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, inner: string) => simplifyLatex(inner))
    .replace(
      /(?<![\p{L}\p{N}$\\])\$(?=\S)([^$\n]+?)(?<=\S)\$(?!\d)/gu,
      (_, inner: string) => simplifyLatex(inner),
    );
}

function formatLine(line: string): string {
  if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
    return "";
  }

  const withoutHeading = line.replace(/^\s{0,3}#{1,6}\s+/, "");
  const bullet = /^(\s*)[*+-]\s+(.*)$/.exec(withoutHeading);

  if (bullet) {
    const indent = bullet[1] ?? "";
    const marker =
      indent.length >= NESTED_INDENT_MIN ? NESTED_BULLET : TOP_LEVEL_BULLET;
    const prefix = indent.length >= NESTED_INDENT_MIN ? "  " : "";

    return `${prefix}${marker} ${bullet[2] ?? ""}`;
  }

  return withoutHeading;
}

/**
 * Converte a resposta da IA (que costuma vir em Markdown/LaTeX) em texto
 * simples e amigável: sem asteriscos, cerquilhas, crases ou cifrões, com
 * listas usando "•" e "–".
 */
export function formatAnalysisText(raw: string): string {
  const withoutLatex = stripLatexDelimiters(raw);

  const formatted = withoutLatex
    .split("\n")
    .map(formatLine)
    .join("\n")
    .replace(/\*\*\*(.+?)\*\*\*/gs, "$1")
    .replace(/\*\*(.+?)\*\*/gs, "$1")
    .replace(/(?<![\p{L}\p{N}_])__(.+?)__(?![\p{L}\p{N}_])/gsu, "$1")
    .replace(/(?<![\p{L}\p{N}*])\*(?=\S)([^*\n]+?)(?<=\S)\*(?![\p{L}\p{N}*])/gu, "$1")
    .replace(/`{1,3}([^`]+?)`{1,3}/g, "$1")
    .replace(/\n{3,}/g, "\n\n");

  return formatted.trim();
}
