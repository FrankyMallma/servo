"use client";

import { useSession } from "next-auth/react";
import { useInventoryScope } from "@inventory/contexts/inventory";
import { PreviewProductOperationsTable as Table } from "@inventory/reports/product_operation";
import { PreviewProductOperationColumns } from "@inventory/reports/product_operation/src/columns-preview-table";

export const PreviewProductOperationsTable = () => {
  const { data: session } = useSession();
  const userRoles = session?.user?.roles;
  const {
    datas: { prev_product_operations },
  } = useInventoryScope();

  if (prev_product_operations.length === 0) return null;

  const mappedData: PreviewProductOperationColumns[] =
    prev_product_operations.map((op) => ({
      operation_date: op.operation_date,
      product_sku: op.product_sku,
      quantity: op.quantity,
      category: op.category,
      unit_price: op.unit_price,
      description: op.description,
      from: op.from,
      to: op.to,
    }));

  return <Table data={mappedData} roles={userRoles} />;
};
