'use client';

import { FC, useMemo } from 'react';
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHead,
  TableRow,
} from 'react-ui';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  columns,
  type RowActions,
  type ProductOperationColumns,
} from './src/columns-table';
import { SelectRowsTableHandler } from '@inventory/types/handlers';
import { cn } from 'helpers';

interface ProductOperationsTableProps {
  data: ProductOperationColumns[];
  roles?: string[];
  handleMore?: () => Promise<void>;
  hasNext?: boolean;
  selection?: SelectRowsTableHandler;
  rowActions?: RowActions;
}

export const ProductOperationsTable: FC<ProductOperationsTableProps> = ({
  data,
  roles,
  handleMore,
  hasNext,
  rowActions,
  selection,
}) => {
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
      .map((col) => col.columnDef.meta?.gridWidth || '1fr')
      .join(' ');
  }, [table.getVisibleLeafColumns()]);

  return (
    <Table className="grid w-full">
      <TableHeader
      className={cn(
          "sticky top-0 z-20 bg-background border-b border-outline/20",
          "block w-full text-on-surface-variant t-body-medium justify-center"
        )}
      >
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow
            className="grid gap-2 h-10 items-center "
            style={{ gridTemplateColumns }}
            key={headerGroup.id}
          >
            {headerGroup.headers.map((header) => (
              <TableHead className="h-full p-0 flex items-center justify-center text-center t-body-medium" key={header.id}>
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
              className="grid gap-2 h-10 border-b border-outline/10 hover:bg-surface-variant/30 relative group cursor-pointer transition-colors items-center odd:bg-outline/5 min-w-0"
              style={{ gridTemplateColumns }}
              key={row.id}
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell
                className="p-0  flex items-center justify-center text-center t-body-medium text-on-surface min-w-0 overflow-hidden"
                key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableRow className="grid gap-4 border-b border-outline/10 ">
            <TableCell colSpan={columns.length} className="h-24 flex items-center justify-center text-on-surface-variant t-body-medium">
              Sin registros.
            </TableCell>
          </TableRow>
        )}
      </TableBody>

      {hasNext && handleMore && (
        <div className="mt-4 flex w-full justify-center">
          <Button variant="outline" onClick={async () => await handleMore()}>
            Mostrar Más
          </Button>
        </div>
      )}
    </Table>
  );
};