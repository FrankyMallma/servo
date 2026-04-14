'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_SUPPLIER } from '@inventory/schemas/supplier';
import { SingleGraphQuery } from '@inventory/types/handlers';
import { Supplier } from './use-get-suppliers';

export interface GetSupplierVariables {
  id: string;
}

export const useGetSupplier: SingleGraphQuery<
  GetSupplierVariables,
  Supplier | null
> = (variables?: GetSupplierVariables) => {
  const [supplier, setSupplier] = useState<Supplier | null>(null);

  const { data, loading, error, refetch } = useQuery(GET_SUPPLIER, {
    variables,
    fetchPolicy: 'cache-and-network',
    skip: !variables?.id,
  });

  useEffect(() => {
    if (data && data.supplier) {
      const node = data.supplier;
      setSupplier({
        id: Number(node.id),
        company_name: node.company_name || '',
        contact: node.contact || '',
      });
    }
  }, [data]);

  return {
    data: supplier,
    loading,
    error,
    refetch: (vars?: GetSupplierVariables) => refetch(vars),
  };
};
