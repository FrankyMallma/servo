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
  type SupplierColumns,
} from './src/columns-table';
import { SelectRowsTableHandler } from '@inventory/types/handlers';
import { cn } from 'helpers';

interface SuppliersTableProps {
  rows: SupplierColumns[];
  roles?: string[];
  handleMore?: () => Promise<void>;
  hasNext?: boolean;
  selection?: SelectRowsTableHandler;
  rowActions?: RowActions;
}

export const SuppliersTable: FC<SuppliersTableProps> = ({
  rows,
  roles,
  handleMore,
  hasNext,
  rowActions,
  selection,
}) => {
  // 1. Role-based column visibility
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
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    state: {
      columnVisibility,
    },
    meta: {
      rowActions, // Pass context row actions to column cells
    },
  });

  // 3. CSS Grid layout based on column widths
  const gridTemplateColumns = useMemo(() => {
    const visibleCols = table.getVisibleLeafColumns();
    return visibleCols
      .map((col) => col.columnDef.meta?.gridWidth || `${col.getSize()}px`)
      .join(' ');
  }, [table.getVisibleLeafColumns()]);

  return (
    <Table className="grid w-full">
      <TableHeader
        className={cn(
          'sticky top-0 z-20 bg-background shadow-sm',
          'block w-full',
        )}
      >
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow
            className="grid gap-2"
            style={{ gridTemplateColumns }}
            key={headerGroup.id}
          >
            {headerGroup.headers.map((header) => {
              return (
                <TableHead className="h-10 p-0 flex items-center justify-center text-outline t-body-medium!" key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>

      <TableBody>
        {table.getRowModel().rows?.length ? (
          table.getRowModel().rows.map((row) => (
            <TableRow
              className="grid gap-2  odd:bg-inverse-surface/5 hover:bg-surface-variant/50 relative group cursor-pointer transition-colors"
              style={{ gridTemplateColumns, height: '40px' }}
              key={row.id}
              data-state={row.getIsSelected() && 'selected'}
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  className="p-0 flex items-center justify-center t-body-medium text-on-surface!"
                  key={cell.id}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableRow className="grid gap-2">
            <TableCell colSpan={columns.length} className="h-24 text-center">
              Sin registros.
            </TableCell>
          </TableRow>
        )}
      </TableBody>

      {/* Optional "Load More" button for paginated data */}
      {hasNext && handleMore && (
        <div className="mt-2">
          <Button onClick={async () => await handleMore()}>Mostrar Más</Button>
        </div>
      )}
    </Table>
  );
};