export type SortDirection = "ascending" | "descending";

export interface SortState<K extends string = string> {
  key: K;
  direction: SortDirection;
}

/** Click on a column header: new column sorts ascending, same column flips. */
export function nextSort<K extends string>(current: SortState<K> | null, key: K): SortState<K> {
  if (!current || current.key !== key) return { key, direction: "ascending" };
  return { key, direction: current.direction === "ascending" ? "descending" : "ascending" };
}

/**
 * Stable, locale-aware sort. Numbers and dates compare numerically, strings
 * with `Intl.Collator` (numeric collation, so "Order 9" < "Order 10").
 */
export function sortRows<T, K extends string>(
  rows: readonly T[],
  sort: SortState<K> | null,
  accessor: (row: T, key: K) => unknown,
  locale?: string,
): T[] {
  if (!sort) return [...rows];
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
  const factor = sort.direction === "ascending" ? 1 : -1;
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      const va = accessor(a.row, sort.key);
      const vb = accessor(b.row, sort.key);
      let result: number;
      if (va == null && vb == null) result = 0;
      else if (va == null) result = 1;
      else if (vb == null) result = -1;
      else if (typeof va === "number" && typeof vb === "number") result = va - vb;
      else if (va instanceof Date && vb instanceof Date) result = va.getTime() - vb.getTime();
      else result = collator.compare(String(va), String(vb));
      return result * factor || a.index - b.index;
    })
    .map(({ row }) => row);
}

/** Case- and accent-insensitive "contains" filter over chosen fields. */
export function filterRows<T>(rows: readonly T[], query: string, fields: (row: T) => unknown[], locale?: string): T[] {
  const q = normalize(query, locale);
  if (!q) return [...rows];
  return rows.filter((row) => fields(row).some((value) => normalize(String(value ?? ""), locale).includes(q)));
}

function normalize(value: string, locale?: string): string {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase(locale).trim();
}

/** Tri-state "select all" for bulk actions. */
export function selectionState(selected: number, total: number): "none" | "some" | "all" {
  if (selected === 0 || total === 0) return "none";
  return selected >= total ? "all" : "some";
}
