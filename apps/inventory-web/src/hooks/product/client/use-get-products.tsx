"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_PRODUCTS_CONNECTION } from "@inventory/schemas/product";
import { SingleGraphQuery } from "@inventory/types/handlers";
import { parse_timezone_tz } from "react-helpers";
import { Category } from "../../category/client/";
import { Supplier } from "../../supplier/client/";

export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string;
  category: Category;
  almacen1_stock: number;
  almacen2_stock: number;
  supplier: Supplier;
  supplier_price: number;
  last_supplier_price: Date;
  wholesale_price: number;
  last_wholesale_price: Date;
  retail_price: number;
  last_retail_price: Date;
  created_at: string;
  updated_at: string;
}

export interface ProductFilters {
  category?: {
    id: number;
  };
  search?: string;
}

export interface ProductsConnectionVariables {
  filters?: ProductFilters;
  all?: boolean;
  first?: number;
  after?: number;
}

export interface ProductsConnection {
  data: Product[];
  loadMore: () => Promise<void>;
  hasNextPage: boolean;
  total: number;
}

export const useGetProducts: SingleGraphQuery<
  ProductsConnectionVariables,
  ProductsConnection
> = (variables?: ProductsConnectionVariables) => {
  const [products, setProducts] = useState<Product[]>([]);

  // Set default pagination: first = 20 if not provided

  const { data, loading, error, refetch, fetchMore } = useQuery(
    GET_PRODUCTS_CONNECTION,
    {
      variables,
      fetchPolicy: "cache-and-network",
    },
  );

  // Extract pagination info from query result
  const pageInfo = data?.products_connection?.pageInfo;
  const hasNextPage = Boolean(pageInfo?.hasNextPage);
  const total = data?.products_connection?.totalCount ?? 0;

  // Update products list whenever data changes (full list after each fetch)
  useEffect(() => {
    if (
      data &&
      data.products_connection &&
      Array.isArray(data.products_connection.edges)
    ) {
      const dataComputed = data.products_connection.edges.map(
        (edge: any): Product => ({
          id: Number(edge.node.id),
          sku: edge.node.sku || "",
          name: edge.node.name || "",
          description: edge.node.description || "",
          category: {
            id: Number(edge.node.category?.id),
            name: edge.node.category?.name || "",
          },
          almacen1_stock: Number(edge.node.almacen1_stock) || 0,
          almacen2_stock: Number(edge.node.almacen2_stock) || 0,
          supplier: edge.node.supplier || "",
          supplier_price: Number(edge.node.supplier_price) || 0,
          last_supplier_price: parse_timezone_tz(edge.node.last_supplier_price),
          wholesale_price: Number(edge.node.wholesale_price) || 0,
          last_wholesale_price: parse_timezone_tz(
            edge.node.last_wholesale_price,
          ),
          retail_price: Number(edge.node.retail_price) || 0,
          last_retail_price: parse_timezone_tz(edge.node.last_retail_price),
          created_at: edge.node.created_at || "",
          updated_at: edge.node.updated_at || "",
        }),
      );
      setProducts(dataComputed);
    }
  }, [data]);

  const handleLoadMore = async () => {
    if (!hasNextPage) return;

    await fetchMore({
      variables: { after: pageInfo.endCursor },
      updateQuery: (previousResult, { fetchMoreResult }) => {
        if (!fetchMoreResult) return previousResult;
        return {
          products_connection: {
            ...fetchMoreResult.products_connection,
            edges: [
              ...previousResult.products_connection.edges,
              ...fetchMoreResult.products_connection.edges,
            ],
            pageInfo: fetchMoreResult.products_connection.pageInfo,
          },
        };
      },
    });
  };

  const connection: ProductsConnection = {
    data: products,
    loadMore: handleLoadMore,
    hasNextPage,
    total,
  };

  return {
    data: connection,
    loading,
    error,
    refetch: (vars?: ProductsConnectionVariables) => refetch(vars),
  };
};
