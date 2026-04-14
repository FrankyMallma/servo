"use client";

import { useLazyQuery } from "@apollo/client";
import { GET_SUPPLIER } from "@inventory/schemas/supplier";
import { AsyncEventHandler } from "@inventory/types/handlers";
import { Supplier } from "./use-get-suppliers";
import { GetSupplierVariables } from "./use-get-supplier";

export const useGetSupplierLazy = (): AsyncEventHandler<
  GetSupplierVariables,
  Supplier | null
> => {
  const [queryFun, { loading }] = useLazyQuery(GET_SUPPLIER);

  const event = async (
    variables: GetSupplierVariables,
  ): Promise<Supplier | null> => {
    const { data } = await queryFun({
      variables,
    });

    if (data && data.supplier) {
      const node = data.supplier;
      return {
        id: Number(node.id),
        company_name: node.company_name || "",
        contact: node.contact || "",
      };
    }

    return null;
  };

  return {
    event,
    loading,
  };
};
