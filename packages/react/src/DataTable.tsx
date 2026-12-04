"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { cx, nextSort, selectionState, sortRows, type SortState } from "@motifspan/core";
import { Checkbox } from "./forms.tsx";
import { Skeleton } from "./display.tsx";
import { useMessages, useMotifspan } from "./provider.tsx";

export interface Column<T> {
  key: string;
  header: ReactNode;
  /** Value used for sorting (defaults to `row[key]`). */
  accessor?: (row: T) => unknown;
  /** Cell rendering (defaults to the accessor value). */
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  align?: "start" | "end";
  /** Marks this column's cell as the row header for screen readers. */
  rowHeader?: boolean;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  caption: ReactNode;
  /** Hide the caption visually but keep it for assistive technology. */
  captionHidden?: boolean;
  sort?: SortState | null;
  defaultSort?: SortState | null;
  onSortChange?: (sort: SortState) => void;
  selectable?: boolean;
  selected?: string[];
  defaultSelected?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Rendered above the table while rows are selected. */
  bulkActions?: (ids: string[]) => ReactNode;
  loading?: boolean;
  empty?: ReactNode;
  className?: string;
}

/**
 * Semantic table with sortable headers (aria-sort + announced changes), row
 * selection with a tri-state "select all", bulk actions, loading and empty
 * states. Filtering stays in the app: pass the filtered rows.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  captionHidden,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  selectable = false,
  selected: selectedProp,
  defaultSelected = [],
  onSelectionChange,
  bulkActions,
  loading = false,
  empty,
  className,
}: DataTableProps<T>) {
  const messages = useMessages();
  const { locale } = useMotifspan();
  const [innerSort, setInnerSort] = useState<SortState | null>(defaultSort);
  const [innerSelected, setInnerSelected] = useState<string[]>(defaultSelected);
  const [announcement, setAnnouncement] = useState("");
  const sort = sortProp !== undefined ? sortProp : innerSort;
  const selected = selectedProp ?? innerSelected;

  const accessor = (row: T, key: string) => {
    const col = columns.find((c) => c.key === key);
    return col?.accessor ? col.accessor(row) : (row as Record<string, unknown>)[key];
  };
  const sorted = useMemo(() => sortRows(rows, sort, accessor, locale), [rows, sort, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  const ids = sorted.map(getRowId);
  const selectedVisible = ids.filter((id) => selected.includes(id));
  const state = selectionState(selectedVisible.length, ids.length);

  // Drop selections that no longer exist (e.g. after filtering or deleting).
  useEffect(() => {
    const valid = selected.filter((id) => rows.some((r) => getRowId(r) === id));
    if (valid.length !== selected.length) setSelected(valid);
  }, [rows]); // eslint-disable-line react-hooks/exhaustive-deps

  function setSelected(next: string[]) {
    if (selectedProp === undefined) setInnerSelected(next);
    onSelectionChange?.(next);
  }
  function changeSort(key: string, label: string) {
    const next = nextSort(sort, key);
    if (sortProp === undefined) setInnerSort(next);
    onSortChange?.(next);
    setAnnouncement(`${label}, ${next.direction === "ascending" ? messages.sortAscending : messages.sortDescending}`);
  }

  const colCount = columns.length + (selectable ? 1 : 0);
  return (
    <div className="ms-stack" data-gap="3">
      {selectable && bulkActions && selected.length > 0 && (
        <div className="ms-bulk-bar" role="region" aria-label={messages.selectedCount(selected.length)}>
          <strong>{messages.selectedCount(selected.length)}</strong>
          {bulkActions(selected)}
        </div>
      )}
      <div className="ms-table-wrap" tabIndex={0} role="region" aria-label={typeof caption === "string" ? caption : undefined}>
        <table className={cx("ms-table", className)} aria-busy={loading || undefined}>
          <caption className={captionHidden ? "ms-visually-hidden" : undefined}>{caption}</caption>
          <thead>
            <tr>
              {selectable && (
                <th data-part="select" scope="col">
                  <Checkbox
                    label={<span className="ms-visually-hidden">{messages.selectAll}</span>}
                    checked={state === "all"}
                    indeterminate={state === "some"}
                    disabled={!ids.length}
                    onChange={() => setSelected(state === "all" ? selected.filter((id) => !ids.includes(id)) : [...new Set([...selected, ...ids])])}
                  />
                </th>
              )}
              {columns.map((col) => {
                const active = sort?.key === col.key;
                const label = typeof col.header === "string" ? col.header : col.key;
                return (
                  <th key={col.key} scope="col" data-align={col.align} aria-sort={col.sortable ? (active ? sort!.direction : "none") : undefined}>
                    {col.sortable ? (
                      <button type="button" data-part="sort" onClick={() => changeSort(col.key, label)}>
                        {col.header}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 4 }, (_, i) => (
                <tr key={`loading-${i}`}>
                  {Array.from({ length: colCount }, (_, j) => (
                    <td key={j}><Skeleton width={j === 0 && selectable ? 18 : "70%"} /></td>
                  ))}
                </tr>
              ))}
            {!loading && sorted.length === 0 && (
              <tr>
                <td colSpan={colCount} style={{ whiteSpace: "normal", padding: 0 }}>{empty ?? <p style={{ padding: 24, textAlign: "center" }}>{messages.noResults}</p>}</td>
              </tr>
            )}
            {!loading &&
              sorted.map((row) => {
                const id = getRowId(row);
                const isSelected = selected.includes(id);
                return (
                  <tr key={id} aria-selected={selectable ? isSelected : undefined}>
                    {selectable && (
                      <td data-part="select">
                        <Checkbox
                          label={<span className="ms-visually-hidden">{messages.selectRow} {id}</span>}
                          checked={isSelected}
                          onChange={() => setSelected(isSelected ? selected.filter((s) => s !== id) : [...selected, id])}
                        />
                      </td>
                    )}
                    {columns.map((col) => {
                      const content = col.render ? col.render(row) : String(accessor(row, col.key) ?? "");
                      return col.rowHeader ? (
                        <th key={col.key} scope="row" data-align={col.align} style={{ fontWeight: 600 }}>{content}</th>
                      ) : (
                        <td key={col.key} data-align={col.align}>{content}</td>
                      );
                    })}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      <div className="ms-visually-hidden" role="status" aria-live="polite">{announcement}</div>
    </div>
  );
}
