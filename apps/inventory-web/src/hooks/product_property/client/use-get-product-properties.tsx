"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_PRODUCT_PROPERTIES } from "@inventory/schemas/product_property";
import { SingleGraphQuery } from "@inventory/types/handlers";

export interface ProductProperty {
  id: number;
  product_id: number;
  property_id: number;
  property: {
    id: number;
    name: string;
    type: string;
    created_at: string;
    updated_at: string;
  };
  value: string;
}

export interface GetProductPropertiesVariables {
  product_id: string;
}

export const useGetProductProperties: SingleGraphQuery<
  GetProductPropertiesVariables,
  ProductProperty[]
> = (variables) => {
  const [productProperties, setProductProperties] = useState<ProductProperty[]>(
    [],
  );

  const { data, loading, error, refetch } = useQuery(GET_PRODUCT_PROPERTIES, {
    variables,
    fetchPolicy: "no-cache",
    skip: !variables.product_id,
  });

  useEffect(() => {
    if (data && Array.isArray(data.product_properties)) {
      const dataComputed = data.product_properties.map(
        (raw: any): ProductProperty => ({
          id: Number(raw.id),
          product_id: Number(raw.product_id),
          property_id: Number(raw.property_id),
          property: {
            id: Number(raw.property?.id),
            name: raw.property?.name || "",
            type: raw.property?.type || "",
            created_at: raw.property?.created_at || "",
            updated_at: raw.property?.updated_at || "",
          },
          value: raw.value || "",
        }),
      );
      setProductProperties(dataComputed);
    }
  }, [data]);

  return {
    data: productProperties,
    loading,
    error,
    refetch,
  };
};
