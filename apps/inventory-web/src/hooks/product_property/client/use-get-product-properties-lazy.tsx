"use client";

import { useLazyQuery } from "@apollo/client";
import { GET_PRODUCT_PROPERTIES } from "@inventory/schemas/product_property";
import {
  ProductProperty,
  GetProductPropertiesVariables,
} from "./use-get-product-properties";
import { AsyncEventHandler } from "@inventory/types/handlers";

export const useGetProductPropertiesLazy = (): AsyncEventHandler<
  GetProductPropertiesVariables,
  ProductProperty[]
> => {
  const [queryFun, { loading }] = useLazyQuery(GET_PRODUCT_PROPERTIES);

  const event = async (
    variables: GetProductPropertiesVariables,
  ): Promise<ProductProperty[]> => {
    const { data, errors } = await queryFun({
      variables,
    });

    if (errors) throw new Error(errors[0].message);

    if (data && Array.isArray(data.product_properties)) {
      return data.product_properties.map(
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
    }

    return [];
  };

  return {
    event,
    loading,
  };
};
