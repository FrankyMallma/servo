"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_PRODUCT_OPERATIONS_CONNECTION } from "@inventory/schemas/product_operation";
import { SingleGraphQuery } from "@inventory/types/handlers";

export interface Location {
  id: number;
  name: string;
  parent_id: string;
  parent?: Location;
}

export interface ProductOperation {
  id: number;
  operation_date: string;
  product_id: string;
  product_sku: string;
  quantity: number;
  unit_price: number;
  description: string;
  supplier: string;
  from: string;
  from_location: Location;
  to: string;
  to_location: Location;
  modified_user: string;
  observations?: string;
}

export interface ProductOperationFilters {
  location?: {
    id: string;
  };
  product?: {
    id: string;
  };
  range_date?: {
    from: string;
    to: string;
  };
}

export interface ProductOperationsConnectionVariables {
  filters?: ProductOperationFilters;
  all?: boolean;
  first?: number;
  after?: number;
}

export interface ProductOperationsConnection {
  data: ProductOperation[];
  loadMore: () => Promise<void>;
  hasNextPage: boolean;
  total: number;
}

export const useGetProductOperations: SingleGraphQuery<
  ProductOperationsConnectionVariables,
  ProductOperationsConnection
> = (variables?: ProductOperationsConnectionVariables) => {
  const [operations, setOperations] = useState<ProductOperation[]>([]);

  const { data, loading, error, refetch, fetchMore } = useQuery(
    GET_PRODUCT_OPERATIONS_CONNECTION,
    {
      variables,
      fetchPolicy: "cache-and-network",
    },
  );

  const pageInfo = data?.product_operations_connection?.pageInfo;
  const hasNextPage = Boolean(pageInfo?.hasNextPage);
  const total = data?.product_operations_connection?.totalCount ?? 0;

  useEffect(() => {
    if (
      data &&
      data.product_operations_connection &&
      Array.isArray(data.product_operations_connection.edges)
    ) {
      const dataComputed = data.product_operations_connection.edges.map(
        (edge: any): ProductOperation => ({
          id: Number(edge.node.id),
          operation_date: edge.node.operation_date || "",
          product_id: edge.node.product_id || "",
          product_sku: edge.node.product_sku || "",
          quantity: Number(edge.node.quantity) || 0,
          unit_price: Number(edge.node.unit_price) || 0,
          description: edge.node.description || "",
          supplier: edge.node.supplier || "",
          from: edge.node.from || "",
          from_location: {
            id: Number(edge.node.from_location?.id),
            name: edge.node.from_location?.name || "",
            parent_id: edge.node.from_location?.parent_id || "",
            parent: edge.node.from_location?.parent,
          },
          to: edge.node.to || "",
          to_location: {
            id: Number(edge.node.to_location?.id),
            name: edge.node.to_location?.name || "",
            parent_id: edge.node.to_location?.parent_id || "",
            parent: edge.node.to_location?.parent,
          },
          modified_user: edge.node.modified_user || "",
          observations: edge.node.observations,
        }),
      );
      setOperations(dataComputed);
    }
  }, [data]);

  const handleLoadMore = async () => {
    if (!hasNextPage) return;

    await fetchMore({
      variables: { after: pageInfo.endCursor },
      updateQuery: (previousResult, { fetchMoreResult }) => {
        if (!fetchMoreResult) return previousResult;
        return {
          product_operations_connection: {
            ...fetchMoreResult.product_operations_connection,
            edges: [
              ...previousResult.product_operations_connection.edges,
              ...fetchMoreResult.product_operations_connection.edges,
            ],
            pageInfo: fetchMoreResult.product_operations_connection.pageInfo,
          },
        };
      },
    });
  };

  const connection: ProductOperationsConnection = {
    data: operations,
    loadMore: handleLoadMore,
    hasNextPage,
    total,
  };

  return {
    data: connection,
    loading,
    error,
    refetch: (vars?: ProductOperationsConnectionVariables) => refetch(vars),
  };
};
