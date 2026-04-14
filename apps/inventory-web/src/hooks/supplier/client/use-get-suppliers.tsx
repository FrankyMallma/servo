"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_SUPPLIERS_CONNECTION } from "@inventory/schemas/supplier";
import { SingleGraphQuery } from "@inventory/types/handlers";

export interface Supplier {
  id: number;
  company_name: string;
  contact: string;
}

export interface SupplierFilters {
  search_name_or_ruc?: string;
}

export interface SuppliersConnectionVariables {
  filters?: SupplierFilters;
  all?: boolean;
  first?: number;
  after?: number;
}

export interface SuppliersConnection {
  data: Supplier[];
  loadMore: () => Promise<void>;
  hasNextPage: boolean;
  total: number;
}

export const useGetSuppliers: SingleGraphQuery<
  SuppliersConnectionVariables,
  SuppliersConnection
> = (variables?: SuppliersConnectionVariables) => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  // Set default pagination: first = 20 if not provided

  const { data, loading, error, refetch, fetchMore } = useQuery(
    GET_SUPPLIERS_CONNECTION,
    {
      variables,
      fetchPolicy: "cache-and-network",
    },
  );

  // Extract pagination info from query result
  const pageInfo = data?.supplier_connection?.pageInfo;
  const hasNextPage = Boolean(pageInfo?.hasNextPage);
  const total = data?.supplier_connection?.totalCount ?? 0;

  // Update suppliers list whenever data changes (full list after each fetch)
  useEffect(() => {
    if (
      data &&
      data.supplier_connection &&
      Array.isArray(data.supplier_connection.edges)
    ) {
      const dataComputed = data.supplier_connection.edges.map(
        (edge: any): Supplier => ({
          id: Number(edge.node.id),
          company_name: edge.node.company_name || "",
          contact: edge.node.contact || "",
        }),
      );
      setSuppliers(dataComputed);
    }
  }, [data]);

  const handleLoadMore = async () => {
    if (!hasNextPage) return;

    await fetchMore({
      variables: { after: pageInfo.endCursor },
      updateQuery: (previousResult, { fetchMoreResult }) => {
        if (!fetchMoreResult) return previousResult;
        return {
          supplier_connection: {
            ...fetchMoreResult.supplier_connection,
            edges: [
              ...previousResult.supplier_connection.edges,
              ...fetchMoreResult.supplier_connection.edges,
            ],
            pageInfo: fetchMoreResult.supplier_connection.pageInfo,
          },
        };
      },
    });
  };

  const connection: SuppliersConnection = {
    data: suppliers,
    loadMore: handleLoadMore,
    hasNextPage,
    total,
  };

  return {
    data: connection,
    loading,
    error,
    refetch: (vars?: SuppliersConnectionVariables) => refetch(vars),
  };
};
