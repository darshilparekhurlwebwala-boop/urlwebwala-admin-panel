"use client";

import { ReactNode } from "react";

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  sortable?: boolean;
  render: (row: T) => ReactNode;
  className?: string;
}

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  loading?: boolean;
  emptyTitle?: string;
  emptyMessage?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  searchClassName?: string;
  rowClassName?: string;
  filters?: ReactNode;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  rowKey: (row: T) => string;
  sortKey?: string;
  sortDirection?: "asc" | "desc";
  onSort?: (key: string) => void;
}

export function DataTable<T>({
  columns,
  rows,
  loading,
  emptyTitle = "No records",
  emptyMessage = "There is nothing to show yet.",
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  searchClassName,
  rowClassName,
  filters,
  page = 1,
  totalPages = 1,
  onPageChange,
  rowKey,
  sortKey,
  sortDirection,
  onSort,
}: DataTableProps<T>) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {(onSearchChange || filters) && (
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          {onSearchChange && (
            <div className={`relative sm:w-72 ${searchClassName ?? ""}`}>
              <input value={searchValue} onChange={(event) => onSearchChange(event.target.value)} placeholder={searchPlaceholder} className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100" />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true">⌕</span>
            </div>
          )}
          {filters && <div className="flex flex-wrap items-center gap-2">{filters}</div>}
        </div>
      )}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[700px] border-collapse">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 ${column.className ?? ""}`}>
                  {column.sortable && onSort ? (
                    <button type="button" onClick={() => onSort(column.key)} className="inline-flex items-center gap-1 hover:text-slate-800">
                      {column.header}
                      {sortKey === column.key && <span>{sortDirection === "asc" ? "▲" : "▼"}</span>}
                    </button>
                  ) : column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={index}>{columns.map((column) => <td key={column.key} className="px-4 py-4"><div className="h-4 animate-pulse rounded bg-slate-100" /></td>)}</tr>
              ))
            ) : rows.length ? (
              rows.map((row) => (
                <tr key={rowKey(row)} className={`hover:bg-slate-50/70 ${rowClassName ?? ""}`}>{columns.map((column) => <td key={column.key} className={`px-4 py-3 text-sm text-slate-700 ${column.className ?? ""}`}>{column.render(row)}</td>)}</tr>
              ))
            ) : (
              <tr><td colSpan={columns.length} className="px-6 py-16 text-center"><p className="font-semibold text-slate-800">{emptyTitle}</p><p className="mt-1 text-sm text-slate-500">{emptyMessage}</p></td></tr>
            )}
          </tbody>
        </table>
      </div>
      {onPageChange && (
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
          <span className="text-xs text-slate-500">Page {page} of {Math.max(totalPages, 1)}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold disabled:opacity-40">Previous</button>
            <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold disabled:opacity-40">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
