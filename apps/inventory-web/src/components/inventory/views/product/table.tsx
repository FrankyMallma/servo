"use client";

import { useSession } from "next-auth/react";
import { useInventoryScope } from "@inventory/contexts/inventory";
import { ProductTable as Table } from "@inventory/reports/product";
import { ProductColumns } from "@inventory/reports/product/src/columns-table";

export const ProductsTable = () => {
  const { data: session } = useSession();
  const userRoles = session?.user?.roles;
  const {
    datas: { products },
    loading: { products: productsLoading },
    handlers: {
      product: { selection },
    },
    events: {
      product: {
        table: { rowActions },
      },
    },
  } = useInventoryScope();

  if (productsLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full text-outline/80 gap-3">
        <div className="w-8 h-8 animate-spin rounded-full border-2 border-outline/80 border-t-transparent" />
        <p className="t-body-medium">Cargando...</p>
      </div>
    );
  }

  const mappedData: ProductColumns[] = products.data.map((product) => ({
    id: product.id,
    sku: product.sku,
    name: product.name,
    description: product.description,
    category: product.category.name,
    almacen1_stock: product.almacen1_stock,
    almacen2_stock: product.almacen2_stock,
    supplier: product.supplier.company_name,
    supplier_price: product.supplier_price,
    last_supplier_price: product.last_supplier_price,
    last_wholesale_price: product.last_wholesale_price,
    last_retail_price: product.last_retail_price,
    wholesale_price: product.wholesale_price,
    retail_price: product.retail_price,
    created_at: product.created_at,
    updated_at: product.updated_at,
  }));

  const tableRowActions = {
    go_to_operations: rowActions.go_to_operations,
    open_properties: rowActions.open_properties,
    open_edit: rowActions.open_edit,
    delete: {
      event: (id: number) => rowActions.delete.event({ id: String(id) }),
      loading: rowActions.delete.loading,
    },
  };

  return (
    <Table
      data={mappedData}
      roles={userRoles}
      handleMore={products.loadMore}
      hasNext={products.hasNextPage}
      selection={selection}
      rowActions={tableRowActions}
    />
  );
};
