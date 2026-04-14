"use client";

// Import conventions:
// - Always use path aliases for internal modules (@cold/*, helpers, @cold/utils/*)
// - Use package imports for shared UI libraries (ui‑components, @tanstack/react‑table, lucide‑react)
// - Never use relative imports across module boundaries

import { ColumnDef } from "@tanstack/react-table";
import {
  SingleEventHandler,
  AsyncEventHandler,
} from "@inventory/types/handlers";
import { Button, Checkbox } from "react-ui";
import { Edit, Trash, ArrowRight } from "lucide-react";
import { getRowActions } from "@inventory/utils/components";
import { ConfirmDeleteDialog } from "@inventory/components/ui";
import { formatDistanceStrict, getTime } from "date-fns";
import { es } from "date-fns/locale";

function getRelativeTime(date: Date) {
  // formatDistanceStrict quita el "alrededor de" (about)
  return formatDistanceStrict(date, new Date(), {
    addSuffix: true,
    locale: es,
  });
}

// NUEVO: Helper para renderizar precios y tags
const PriceCell = ({ price, date }: { price: number; date: Date }) => {
  const formattedPrice = price.toFixed(2);
  const relativeTime = getTime(date) > 0 ? getRelativeTime(date) : null;

  return (
    // 1. Cambiamos "group" por "group/price" para aislar el hover solo a esta celda
    <div className="group/price relative flex items-center justify-center w-full">
      {/* PRECIO */}
      <span
        className={`text-on-surface whitespace-nowrap transition-opacity duration-200 ${
          // 2. Cambiamos a group-hover/price
          relativeTime ? "group-hover/price:opacity-0" : ""
        }`}
      >
        {formattedPrice}
      </span>

      {/* ETIQUETA TIEMPO */}
      {relativeTime && (
        // 3. Cambiamos a group-hover/price y añadimos 'pointer-events-none'
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover/price:opacity-100 pointer-events-none transition-opacity duration-200 bg-surface-variant text-on-surface-variant px-2 py-0.5 rounded-md whitespace-nowrap uppercase t-label-small w-fit">
          {relativeTime}
        </span>
      )}
    </div>
  );
};

// 1. ProductColumns type – defines the data shape for table rows
export interface ProductColumns {
  id: number;
  sku: string;
  name: string;
  description: string;
  category: string;
  almacen1_stock: number;
  almacen2_stock: number;
  supplier: string;
  supplier_price: number;
  last_supplier_price: Date;
  wholesale_price: number;
  last_wholesale_price: Date;
  retail_price: number;
  last_retail_price: Date;
  created_at: string;
  updated_at: string;
}

// 2. RowActions interface – must match context.events.product.table.rowActions
export interface RowActions {
  open_properties: SingleEventHandler<number>;
  go_to_operations: SingleEventHandler<number>;
  open_edit: SingleEventHandler<number>;
  delete: AsyncEventHandler<number>;
}

// 3. Column definitions
export const columns: ColumnDef<ProductColumns>[] = [
  // Selection checkbox column (if selection handler provided)
  {
    id: "select",
    header: ({ table }) => {
      const meta = table.options.meta;
      const selection = meta?.selection;
      return (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(value) => {
            const rows = table.getRowModel().rows;
            const ids = rows.map((i) => i.id);
            if (value) {
              selection?.addManySelected(ids);
            } else {
              selection?.removeManySelected(ids);
            }
          }}
          className="size-5 data-[state=checked]:bg-primary data-[state=checked]:border-primary data-[state=checked]:text-on-primary"
          disabled={false}
          aria-label="Select row"
        />
      );
    },
    cell: ({ row, table }) => {
      const meta = table.options.meta;
      const selection = meta?.selection;
      const isSelected = selection?.selected.includes(row.id);
      return (
        <Checkbox
          className="size-5 mx-auto data-[state=checked]:text-primary-container data-[state=checked]:border-outline/32"
          disabled={false}
          checked={isSelected}
          onCheckedChange={(value) => {
            if (value) {
              selection?.addSelected(row.id);
            } else {
              selection?.removeSelected(row.id);
            }
          }}
          aria-label="Select row"
        />
      );
    },
    meta: {
      gridWidth: "32px",
      ignoreRowClick: true,
      allowedRoles: ["Production"], // Optional: restrict to specific roles
    },
  },
  {
    accessorKey: "sku",
    header: () => (
      <div className=" text-on-surface-variant truncate text-center">SKU</div>
    ),
    cell: ({ row }) => (
      <div className="uppercase truncate text-on-surface">
        {row.original.sku}
      </div>
    ),
    meta: {
      gridWidth: "minmax(120px, 200px)",
    },
  },
  // Name column
  {
    accessorKey: "name",
    header: () => (
      <div className=" text-inverse-surface truncate text-center">Nombre</div>
    ),
    cell: ({ row }) => (
      <div className="uppercase text-on-surface truncate">
        {row.original.name}
      </div>
    ),
    meta: {
      gridWidth: "minmax(200px, 1fr)", // Takes remaining space
    },
  },
  // Supplier column
  {
    accessorKey: "supplier",
    header: () => (
      <div className=" text-inverse-surface truncate text-center">
        Proveedor
      </div>
    ),
    cell: ({ row }) => (
      <div className="uppercase text-on-surface truncate text-center">
        {row.original.supplier}
      </div>
    ),
    meta: {
      gridWidth: "minmax(140px, 200px)",
    },
  },
  // Category column
  {
    accessorKey: "category",
    header: () => (
      <div className=" text-inverse-surface truncate text-center">
        Categoría
      </div>
    ),
    cell: ({ row }) => (
      <div className="uppercase text-on-surface truncate text-center">
        {row.original.category}
      </div>
    ),
    meta: {
      gridWidth: "minmax(120px, 150px)",
    },
  },
  // Stock column
  {
    accessorKey: "wharehouse_stock",
    header: () => (
      <div className=" text-inverse-surface truncate text-center">
        Stock (AC1)
      </div>
    ),
    cell: ({ row }) => (
      <div className="uppercase text-on-surface text-center">
        {String(row.original.almacen1_stock)}
      </div>
    ),
    meta: {
      gridWidth: "100px",
    },
  },
  // Stock column
  {
    accessorKey: "wharehouse_stock",
    header: () => (
      <div className=" text-inverse-surface truncate text-center">
        Stock (AC2)
      </div>
    ),
    cell: ({ row }) => (
      <div className="uppercase text-on-surface truncate text-center">
        {String(row.original.almacen2_stock)}
      </div>
    ),
    meta: {
      gridWidth: "100px",
    },
  },
  // Supplier price column
  {
    accessorKey: "supplier_price",
    header: () => (
      <div className=" text-inverse-surface truncate text-center">
        Precio Proveedor
      </div>
    ),
    cell: ({ row }) => (
      <PriceCell
        price={row.original.supplier_price}
        date={row.original.last_supplier_price}
      />
    ),
    meta: { gridWidth: "150px" },
  },
  // Wholesale price column
  {
    accessorKey: "wholesale_price",
    header: () => (
      <div className=" text-inverse-surface truncate text-center">
        Precio Mayorista
      </div>
    ),
    cell: ({ row }) => (
      <PriceCell
        price={row.original.wholesale_price}
        date={row.original.last_wholesale_price}
      />
    ),
    meta: { gridWidth: "150px" },
  },
  // Retail price column
  {
    accessorKey: "retail_price",
    header: () => (
      <div className=" text-inverse-surface truncate text-center">
        Precio Minorista
      </div>
    ),
    cell: ({ row }) => (
      <PriceCell
        price={row.original.retail_price}
        date={row.original.last_retail_price}
      />
    ),
    meta: { gridWidth: "150px" },
  },
  // Action column: go to operations
  {
    id: "go_to_operations",
    header: () => (
      <div className=" text-inverse-surface truncate text-center">
        Operaciones
      </div>
    ),
    cell: ({ row, table }) => {
      const actions = getRowActions<RowActions>(table);
      return (
        <div className="w-full flex items-center justify-center gap-2 text-center">
          <Button
            onClick={(event) => {
              event.stopPropagation();
              actions.go_to_operations.event(row.original.id);
            }}
            variant="ghost"
            className="text-primary/70 p-0 size-8 hover:text-primary-container hover:bg-primary-container/12 disabled:text-outline text-center"
            title="Ver operaciones"
          >
            <ArrowRight className="size-5" />
          </Button>
        </div>
      );
    },
    meta: {
      gridWidth: "100px",
      allowedRoles: ["Production"], // Optional: restrict to specific roles
      ignoreRowClick: true,
    },
  },
  // Action column: edit
  {
    id: "edit",
    cell: ({ row, table }) => {
      const actions = getRowActions<RowActions>(table);
      return (
        <div className="w-full flex items-center justify-center gap-2 text-center">
          <Button
            onClick={(event) => {
              event.stopPropagation();
              actions.open_edit.event(row.original.id);
            }}
            variant="ghost"
            className="text-primary/70 p-0 size-8 hover:bg-primary-container/12 disabled:text-outline text-center"
            title="Editar producto"
          >
            <Edit className="size-5" />
          </Button>
        </div>
      );
    },
    meta: {
      gridWidth: "32px",
      allowedRoles: ["Production"], // Optional: restrict to specific roles
      ignoreRowClick: true,
    },
  },
  // Action column: delete
  {
    id: "delete",
    cell: ({ row, table }) => {
      const actions = getRowActions<RowActions>(table);
      return (
        <div className="w-full flex items-center justify-center gap-2 text-center">
          <ConfirmDeleteDialog
            onConfirm={() => actions.delete.event(row.original.id)}
            title="Eliminar Producto"
            description="¿Estas seguro eliminar este producto?"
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
      gridWidth: "32px",
      allowedRoles: ["Production"], // Optional: restrict to specific roles
      ignoreRowClick: true,
    },
  },
];
