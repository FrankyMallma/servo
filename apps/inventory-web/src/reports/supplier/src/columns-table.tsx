"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "react-ui";
import { Edit, Trash } from "lucide-react";
import { getRowActions } from "@inventory/utils/components";
import { ConfirmDeleteDialog } from "@inventory/components/ui";
import {
  SingleEventHandler,
  AsyncEventHandler,
} from "@inventory/types/handlers";

export interface SupplierColumns {
  id: number;
  company_name: string;
  contact: string;
}

export interface RowActions {
  edit: SingleEventHandler<number>;
  delete: AsyncEventHandler<number>;
}

export const columns: ColumnDef<SupplierColumns>[] = [
  {
    accessorKey: "company_name",
    header:() => (
      <div className=" text-on-surface-variant truncate text-center">
        Nombre de la Empresa
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-on-surface truncate text-center">
        {row.original.company_name}
      </div>
    ),
    meta: { gridWidth: "minmax(200px, 1fr)" },
  },
  {
    accessorKey: "contact",
    header:() => (
      <div className=" text-on-surface-variant truncate text-center">
        Contacto
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-on-surface truncate text-center">
        {row.original.contact}
      </div>
    ),
    meta: { gridWidth: "minmax(150px, 1fr)" },
  },
  {
    id: "edit",
    cell: ({ row, table }) => {
      const actions = getRowActions<RowActions>(table);
      return (
        <Button
        size="icon"
        variant="ghost"
        onClick={(e) => {
          e.stopPropagation();
          actions.edit.event(row.original.id);
        }}
        className="text-primary/70 hover: p-0 size-8 hover:bg-primary-container/12 disabled:text-outline text-center"
        >
          <Edit className="size-5" />
        </Button>
      );
    },
    meta: { gridWidth: "60px" },
  },
  {
    id: "delete",
    cell: ({ row, table }) => {
      const actions = getRowActions<RowActions>(table);
      return (
        <ConfirmDeleteDialog
        onConfirm={() => actions.delete.event(row.original.id)}
        title="Eliminar Proveedor"
        description="¿Estas seguro eliminar este proveedor?"
        >
          <Button
            size="icon"
            variant="ghost"
            disabled={actions.delete.loading}
            className="text-error/70 p-0 size-8 hover:bg-error-container/12 hover:text-error disabled:text-outline text-center"
            >
            <Trash className="size-5" />
          </Button>
        </ConfirmDeleteDialog>
      );
    },
    meta: { gridWidth: "60px" },
  },
];