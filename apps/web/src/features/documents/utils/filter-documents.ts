import type { DocumentListItem, DocumentStatus } from "../types";

export type StatusFilter = "ALL" | DocumentStatus;

export type StatusCounts = Record<StatusFilter, number>;

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function filterDocuments(
  items: readonly DocumentListItem[],
  query: string,
  status: StatusFilter,
): DocumentListItem[] {
  const normalizedQuery = normalizeSearchText(query);

  return items.filter((item) => {
    const matchesStatus = status === "ALL" || item.status === status;
    const matchesQuery =
      normalizedQuery === "" ||
      normalizeSearchText(item.title).includes(normalizedQuery);

    return matchesStatus && matchesQuery;
  });
}

export function countByStatus(
  items: readonly DocumentListItem[],
): StatusCounts {
  const counts: StatusCounts = {
    ALL: items.length,
    COMPLETED: 0,
    PROCESSING: 0,
    FAILED: 0,
  };

  for (const item of items) {
    counts[item.status] += 1;
  }

  return counts;
}
