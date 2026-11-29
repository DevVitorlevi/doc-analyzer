import { describe, expect, it } from "vitest";

import type { DocumentListItem } from "../types";

import {
  countByStatus,
  filterDocuments,
  normalizeSearchText,
} from "./filter-documents";

function makeItem(
  id: string,
  title: string,
  status: DocumentListItem["status"],
): DocumentListItem {
  return {
    id,
    title,
    status,
    createdAt: "2026-11-19T12:00:00.000Z",
    sizeBytes: 1024,
    mimeType: "application/pdf",
  };
}

const items = [
  makeItem("1", "Contrato de Prestação", "COMPLETED"),
  makeItem("2", "Parecer jurídico", "PROCESSING"),
  makeItem("3", "Petição inicial", "FAILED"),
  makeItem("4", "Contrato de locação", "COMPLETED"),
];

describe("normalizeSearchText", () => {
  it("remove acentos, ignora maiúsculas e apara espaços", () => {
    expect(normalizeSearchText("  Prestação ")).toBe("prestacao");
  });
});

describe("filterDocuments", () => {
  it("devolve tudo sem busca e com o filtro Todos", () => {
    expect(filterDocuments(items, "", "ALL")).toHaveLength(4);
  });

  it("busca por título ignorando acentos e maiúsculas", () => {
    const result = filterDocuments(items, "PRESTACAO", "ALL");

    expect(result.map((item) => item.id)).toEqual(["1"]);
  });

  it("filtra por status", () => {
    const result = filterDocuments(items, "", "COMPLETED");

    expect(result.map((item) => item.id)).toEqual(["1", "4"]);
  });

  it("combina busca e status", () => {
    const result = filterDocuments(items, "locacao", "COMPLETED");

    expect(result.map((item) => item.id)).toEqual(["4"]);
  });

  it("devolve vazio quando nada corresponde", () => {
    expect(filterDocuments(items, "inexistente", "ALL")).toEqual([]);
  });
});

describe("countByStatus", () => {
  it("conta o total e cada status", () => {
    expect(countByStatus(items)).toEqual({
      ALL: 4,
      COMPLETED: 2,
      PROCESSING: 1,
      FAILED: 1,
    });
  });
});
