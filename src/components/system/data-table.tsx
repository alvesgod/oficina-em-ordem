import type { ReactNode } from "react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

import { ErrorState, TableSkeleton } from "./states";

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: "left" | "right";
  /** Hide on small screens to keep tables readable on phones. */
  hideOnMobile?: boolean;
};

type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  /** Rendered in place of the body when there are no rows. */
  empty: ReactNode;
  toolbar?: ReactNode;
  className?: string;
};

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  loading,
  error,
  onRetry,
  empty,
  toolbar,
  className,
}: DataTableProps<T>) {
  const hidden = (c: Column<T>) => (c.hideOnMobile ? "hidden md:table-cell" : undefined);

  return (
    <div className={cn("overflow-hidden rounded-lg border bg-card shadow-card", className)}>
      {toolbar && <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center">{toolbar}</div>}
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((c) => (
              <TableHead key={c.key} className={cn(c.align === "right" && "text-right", hidden(c))}>
                {c.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        {!loading && !error && rows.length > 0 && (
          <TableBody>
            {rows.map((row) => (
              <TableRow key={getRowId(row)}>
                {columns.map((c) => (
                  <TableCell key={c.key} className={cn(c.align === "right" && "text-right tabular", hidden(c))}>
                    {c.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        )}
      </Table>
      {loading && <TableSkeleton columns={Math.min(columns.length, 4)} />}
      {!loading && error && (
        <div className="p-4"><ErrorState onRetry={onRetry} className="border-0" /></div>
      )}
      {!loading && !error && rows.length === 0 && (
        <div className="p-4 [&>*]:border-0">{empty}</div>
      )}
    </div>
  );
}
