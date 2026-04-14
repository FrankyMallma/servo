"use client";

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
  type PreviewProductOperationColumns,
} from "./src/columns-preview-table";
import { SelectRowsTableHandler } from "@inventory/types/handlers";

interface PreviewProductOperationsTableProps {
  data: PreviewProductOperationColumns[];
  roles?: string[];
  handleMore?: () => Promise<void>;
  hasNext?: boolean;
  selection?: SelectRowsTableHandler;
  rowActions?: RowActions;
}

export const PreviewProductOperationsTable: FC<
  PreviewProductOperationsTableProps
> = ({ data, roles, handleMore, hasNext, rowActions, selection }) => {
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

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    state: { columnVisibility },
    meta: { rowActions },
  });

  const gridTemplateColumns = useMemo(() => {
    const visibleCols = table.getVisibleLeafColumns();
    return visibleCols
      .map((col) => col.columnDef.meta?.gridWidth || `${col.getSize()}px`)
      .join(" ");
  }, [table.getVisibleLeafColumns()]);

  return (
    // Se añade h-[400px] y overflow-auto al contenedor para el scroll
    <div className="w-[calc(100%-32px)] h-[calc(100%-32px)] flex flex-col m-4 border border-outline/20 rounded-[8px] bg-background">
      
      {/* 
          Este contenedor toma el espacio restante y gestiona el scroll.
          Al usar 'overflow-auto', el scroll se limitará solo a esta área.
      */}
      <div className="w-full flex-1 overflow-auto rounded-[8px]">
        <Table className="grid w-full min-w-[800px]"> 
          <TableHeader className="sticky top-0 z-20 bg-background w-full block">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                className="grid"
                style={{ gridTemplateColumns, height: '40px' }}
                key={headerGroup.id}
              >
                {headerGroup.headers.map((header) => (
                  <TableHead
                    className="flex items-center justify-center text-center t-body-medium text-on-surface px-2"
                    key={header.id}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody className="block w-full">
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  className="grid gap-1  odd:bg-inverse-surface/5 hover:bg-surface-variant/50 relative group cursor-pointer transition-colors"
                  style={{ gridTemplateColumns, height: '40px' }}
                  key={row.id}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      className="p-0 flex items-center justify-center text-center t-body-medium px-2"
                      key={cell.id}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-20 text-outline/60">
                <span className="t-body-medium">Sin registro</span>
              </div>
            )}
          </TableBody>
        </Table>
      </div>
      
      {hasNext && handleMore && (
        <div className="p-4 border-t border-outline/10">
          <Button className="w-full" onClick={async () => await handleMore()}>
            Mostrar Más
          </Button>
        </div>
      )}
    </div>
  );
};