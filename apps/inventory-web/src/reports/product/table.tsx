"use client";

// Import conventions:
// - Always use path aliases for internal modules (@cold/*, helpers, @cold/utils/*)
// - Use package imports for shared UI libraries (ui‑components, @tanstack/react‑table)
// - Never use relative imports across module boundaries

import { FC, useMemo } from "react";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHead,
  TableRow,
} from "react-ui";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  columns,
  type RowActions,
  type ProductColumns,
} from "./src/columns-table";
import { SelectRowsTableHandler } from "@inventory/types/handlers";
import { getRowActions } from "@inventory/utils/components";
import { cn } from "helpers";

interface ProductTableProps {
  data: ProductColumns[];
  roles?: string[];
  handleMore?: () => Promise<void>;
  hasNext?: boolean;
  selection?: SelectRowsTableHandler;
  rowActions?: RowActions;
}

export const ProductTable: FC<ProductTableProps> = ({
  data,
  roles,
  handleMore,
  hasNext,
  rowActions,
  selection,
}) => {
  // 1. Role‑based column visibility
  const columnVisibility = useMemo(() => {
    if (!roles) return {};
    const visibilityState: Record<string, boolean> = {};
    columns.forEach((col: any) => {
      const allowedRoles = col.meta?.allowedRoles as string[] | undefined;
      const colId = col.id || col.accessorKey;
      if (allowedRoles && allowedRoles.length > 0) {
        const hasPermission = allowedRoles.some((role) => roles.includes(role));
        if (!hasPermission) {
          visibilityState[colId] = false;
        }
      }
    });
    return visibilityState;
  }, [roles]);

  // 2. TanStack Table initialization
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => String(row.id),
    state: {
      columnVisibility,
      rowSelection: selection
        ? Object.fromEntries(selection.selected.map((id) => [id, true]))
        : {},
    },
    meta: {
      selection,
      rowActions, // Pass context row actions to column cells
    },
  });

  // 3. CSS Grid layout based on column widths
  const gridTemplateColumns = useMemo(() => {
    const visibleCols = table.getVisibleLeafColumns();
    return visibleCols
      .map((col) => col.columnDef.meta?.gridWidth || `${col.getSize()}px`)
      .join(" ");
  }, [table.getVisibleLeafColumns()]);

  return (
    <Table className="grid w-full">
      <TableHeader
        className={cn(
          "sticky top-0 z-20 bg-background border-b border-outline/20",
          "block w-full text-on-surface-variant! t-body-medium justify-center"
        )}
      >
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow
            // Cambiado py-3 por h-11 (44px)
            className="grid gap-2 h-11 items-center"
            style={{ gridTemplateColumns }}
            key={headerGroup.id}
          >
            {headerGroup.headers.map((header) => {
              return (
                <TableHead
                  // Cambiado h-auto por h-full
                  className="h-full p-0 flex items-center justify-center text-center t-body-medium"
                  key={header.id}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>

      <TableBody className="block w-full">
        {table.getRowModel().rows?.length ? (
          table.getRowModel().rows.map((row) => {
            const actions = getRowActions<RowActions>(table);
            return (
              <TableRow
                // Cambiado py-3 por h-11 (44px) y añadido min-w-0 para permitir truncado
                className="grid gap-2 h-11 border-b border-outline/10 hover:bg-surface-variant/30 relative group cursor-pointer transition-colors items-center odd:bg-outline/5 min-w-0"
                style={{ gridTemplateColumns }}
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                onClick={() => actions.open_properties.event(row.original.id)}
              >
                {row.getVisibleCells().map((cell) => {
                  const ignoreRowClick =
                    cell.column.columnDef.meta?.ignoreRowClick;
                  return (
                    <TableCell
                      // Altura completa, min-w-0 y overflow-hidden necesarios para el elipsis
                      className="p-0  flex items-center justify-center text-center t-body-medium text-on-surface min-w-0 overflow-hidden"
                      key={cell.id}
                      onClick={(e) => {
                        if (ignoreRowClick) {
                          e.stopPropagation();
                        }
                      }}
                    >
                      {/* Div envolvente obligatorio para forzar el truncate "..." */}
                      <div className="truncate w-full px-1">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </div>
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })
        ) : (
          <TableRow className="grid gap-4 border-b border-outline/10 ">
            <TableCell
              colSpan={columns.length}
              className="h-24 flex items-center justify-center text-on-surface-variant t-body-medium"
            >
              Sin registros.
            </TableCell>
          </TableRow>
        )}
      </TableBody>

      {/* Optional "Load More" button for paginated data */}
      {hasNext && handleMore && (
        <div className="mt-4 flex w-full justify-center">
          <Button onClick={async () => await handleMore()}>Mostrar Más</Button>
        </div>
      )}
    </Table>
  );
};