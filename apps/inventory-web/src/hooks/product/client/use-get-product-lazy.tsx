"use client";

import { useLazyQuery } from "@apollo/client";
import { GET_PRODUCT } from "@inventory/schemas/product";
import { AsyncEventHandler } from "@inventory/types/handlers";
import { Product } from "./use-get-products";

export interface GetProductVariables {
  id: string;
}

export const useGetProductLazy = (): AsyncEventHandler<
  GetProductVariables,
  Product | null
> => {
  const [queryFun, { loading }] = useLazyQuery(GET_PRODUCT);

  const event = async (
    variables: GetProductVariables,
  ): Promise<Product | null> => {
    const { data } = await queryFun({
      variables,
    });

    if (data && data.product) {
      const node = data.product;
      return {
        id: Number(node.id),
        sku: node.sku || "",
        name: node.name || "",
        description: node.description || "",
        category: {
          id: Number(node.category?.id),
          name: node.category?.name || "",
        },
        almacen1_stock: Number(node.almacen1_stock) || 0,
        almacen2_stock: Number(node.almacen1_stock) || 0,
        supplier: node.supplier || "",
        supplier_price: Number(node.supplier_price) || 0,
        last_supplier_price: node.last_supplier_price || "",
        wholesale_price: Number(node.wholesale_price) || 0,
        last_wholesale_price: node.last_wholesale_price || "",
        retail_price: Number(node.retail_price) || 0,
        last_retail_price: node.last_retail_price || "",
        created_at: node.created_at || "",
        updated_at: node.updated_at || "",
      };
    }

    return null;
  };

  return {
    event,
    loading,
  };
};
