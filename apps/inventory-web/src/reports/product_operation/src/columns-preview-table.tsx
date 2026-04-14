"use client";

import { ColumnDef } from "@tanstack/react-table";
import { date_format_local } from "helpers";

// 1. PreviewProductOperationColumns type – defines the data shape for table rows
export interface PreviewProductOperationColumns {
  operation_date: Date;
  product_sku: string;
  quantity: number;
  unit_price: number;
  description: string;
  category: string; // Added this since it comes from the sheet
  from: string;
  to: string;
  observations?: string;
}

// 2. RowActions interface – optional, not defined for preview
export interface RowActions {
  // No actions for preview
}

// 3. Column definitions
export const columns: ColumnDef<PreviewProductOperationColumns>[] = [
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
      return (
        <div className="uppercase t-body-small text-on-surface text-center">
          {date_format_local(date) || "--"}
        </div>
      );
    },
    meta: {
      gridWidth: "140px",
    },
  },
  // Product ID column
  {
    accessorKey: "product_id",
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
      gridWidth: "120px",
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
      gridWidth: "100px",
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
      gridWidth: "120px",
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
      <div className="uppercase t-body-small text-on-surface">
        {row.original.description}
      </div>
    ),
    meta: {
      gridWidth: "1fr",
    },
  },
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
      gridWidth: "120px",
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
      gridWidth: "120px",
    },
  },
];
