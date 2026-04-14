'use client';

import { useLazyQuery } from '@apollo/client';
import { GET_SUPPLIERS_CONNECTION } from '@inventory/schemas/supplier';
import { AsyncEventHandler } from '@inventory/types/handlers';
import { Supplier, SuppliersConnectionVariables } from './use-get-suppliers';

export const useGetSuppliersLazy = (): AsyncEventHandler<
  SuppliersConnectionVariables,
  Supplier[]
> => {
  const [queryFun, { loading }] = useLazyQuery(GET_SUPPLIERS_CONNECTION);

  const event = async (variables?: SuppliersConnectionVariables): Promise<Supplier[]> => {
    const { data, error } = await queryFun({
      variables,
    });

    if (error) {
      throw new Error(error.message);
    }

    // Checking for the connection structure (edges -> node)
    if (data?.supplier_connection?.edges && Array.isArray(data.supplier_connection.edges)) {
      return data.supplier_connection.edges.map(
        (edge: any): Supplier => ({
          id: Number(edge.node.id),
          company_name: edge.node.company_name || '',
          contact: edge.node.contact || '',
        }),
      );
    }

    return [];
  };

  return {
    event,
    loading,
  };
};
