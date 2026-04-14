"use client";

import { ColumnDef } from "@tanstack/react-table";
import { AsyncEventHandler } from "@inventory/types/handlers";
import { Button } from "react-ui";
import { Trash } from "lucide-react";
import { getRowActions } from "@inventory/utils/components";
import { date_format_local, parse_timezone } from "react-helpers";
import { ProductOperation } from "@inventory/hooks/product_operation/client";
import { ConfirmDeleteDialog } from "@inventory/components/ui";

// 1. ProductOperationColumns type – defines the data shape for table rows
export type ProductOperationColumns = ProductOperation;

// 2. RowActions interface – must match context.events.product_operation.delete
export interface RowActions {
  delete: AsyncEventHandler<string>;
}

// 3. Column definitions
export const columns: ColumnDef<ProductOperationColumns>[] = [
  // Operation date column
  {
    accessorKey: "operation_date",
    header: () => (
      <div className="t-title-small text-inverse-surface truncate text-center">
        Fecha
      </div>
    ),
    cell: ({ row }) => {
      const date = row.original.operation_date
        ? new Date(row.original.operation_date)
        : null;
      console.log(
        row.original.operation_date,
        date,
        parse_timezone(row.original.operation_date),
        date?.toLocaleString("es-PE"),
      );
      return (
        <div className="uppercase t-body-small text-on-surface text-center">
          {date_format_local(date) || "--"}
        </div>
      );
    },
    meta: {
      gridWidth: "100px",
    },
  },
  // Product ID column
  {
    accessorKey: "product_sku",
    header: () => (
      <div className="t-title-small text-inverse-surface truncate text-center">
        SKU
      </div>
    ),
    cell: ({ row }) => (
      <div className="uppercase t-body-small text-on-surface text-center">
        {row.original.product_sku}
      </div>
    ),
    meta: {
      gridWidth: "100px",
    },
  },
  // Quantity column
  {
    accessorKey: "quantity",
    header: () => (
      <div className="t-title-small text-inverse-surface truncate text-center">
        Cantidad
      </div>
    ),
    cell: ({ row }) => (
      <div className="uppercase t-body-small text-on-surface text-center">
        {String(row.original.quantity)}
      </div>
    ),
    meta: {
      gridWidth: "120px",
    },
  },
  // Unit price column
  {
    accessorKey: "unit_price",
    header: () => (
      <div className="t-title-small text-inverse-surface truncate text-center">
        Precio Unitario
      </div>
    ),
    cell: ({ row }) => (
      <div className="uppercase t-body-small text-on-surface text-center">
        {row.original.unit_price.toFixed(2)}
      </div>
    ),
    meta: {
      gridWidth: "140px",
    },
  },
  // Description column
  {
    accessorKey: "description",
    header: () => (
      <div className="t-title-small text-inverse-surface truncate text-center">
        Descripción
      </div>
    ),
    cell: ({ row }) => (
      <div className="uppercase text-on-surface truncate">
        {row.original.description}
      </div>
    ),
    meta: {
      gridWidth: "minmax(200px, 1fr)",
    },
  },
  // Supplier column
  {
    accessorKey: "supplier",
    header: () => (
      <div className="t-title-small text-inverse-surface truncate text-center">
        Proveedor
      </div>
    ),
    cell: ({ row }) => (
      <div className="uppercase t-body-small text-on-surface">
        {row.original.supplier}
      </div>
    ),
    meta: {
      gridWidth: "140px",
    },
  },
  // From column
  {
    accessorKey: "from",
    header: () => (
      <div className="t-title-small text-inverse-surface truncate text-center">
        Desde
      </div>
    ),
    cell: ({ row }) => (
      <div className="uppercase t-body-small text-on-surface">
        {row.original.from}
      </div>
    ),
    meta: {
      gridWidth: "140px",
    },
  },
  // To column
  {
    accessorKey: "to",
    header: () => (
      <div className="t-title-small text-inverse-surface truncate text-center">
        Hacia
      </div>
    ),
    cell: ({ row }) => (
      <div className="uppercase t-body-small text-on-surface">
        {row.original.to}
      </div>
    ),
    meta: {
      gridWidth: "140px",
    },
  },
  // Delete action column
  {
    id: "actions",
    cell: ({ row, table }) => {
      const actions = getRowActions<RowActions>(table);
      return (
        <div className="w-full flex items-center justify-center gap-2 text-center">
          <ConfirmDeleteDialog
            onConfirm={() => actions.delete.event(String(row.original.id))}
            title="Eliminar Operación"
            description="¿Estas seguro eliminar esta operación?"
          >
            <Button
              variant="ghost"
              disabled={actions.delete.loading}
              className="text-error/70 p-0 size-8 hover:bg-error-container/12 hover:text-error disabled:text-outline text-center"
              title="Eliminar"
            >
              <Trash className="size-5" />
            </Button>
          </ConfirmDeleteDialog>
        </div>
      );
    },
    meta: {
      gridWidth: "40px",
      allowedRoles: ["Production"], // restrict to specific roles
    },
  },
];
