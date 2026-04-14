"use client";

import { useSession } from "next-auth/react";
import { useInventoryOperationsScope } from "@inventory/contexts/inventory-operations";
import { ProductOperationsTable as Table } from "@inventory/reports/product_operation";
import { ProductOperationColumns } from "@inventory/reports/product_operation/src/columns-table";

export const ProductOperationsTable = () => {
  const { data: session } = useSession();
  const userRoles = session?.user?.roles;
  const {
    datas: { product_operations: connection },
    loading: { product_operations: loading },
    events: {
      product_operation: { delete: deleteAction },
    },
  } = useInventoryOperationsScope();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full text-outline/80 gap-3">
        <div className="w-8 h-8 animate-spin rounded-full border-2 border-outline/80 border-t-transparent" />
        <p className="t-body-medium">Cargando...</p>
      </div>
    );
  }

  const data: ProductOperationColumns[] = connection.data;

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="t-title-medium text-outline h-40 flex items-center justify-center">
          No hay registros
        </p>
      </div>
    );
  }

  const rowActions = {
    delete: deleteAction,
  };

  return (
    <Table
      data={data}
      roles={userRoles}
      handleMore={connection.loadMore}
      hasNext={connection.hasNextPage}
      rowActions={rowActions}
    />
  );
};
