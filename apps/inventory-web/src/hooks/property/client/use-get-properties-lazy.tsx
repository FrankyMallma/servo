"use client";

import { useLazyQuery } from "@apollo/client";
import { GET_PROPERTIES } from "@inventory/schemas/property";
import { AsyncEventHandler } from "@inventory/types/handlers";

export interface Property {
  id: number;
  name: string;
  type: string;
  created_at: string;
  updated_at: string;
}
interface PropertyFilters {
  search_name?: string;
}

interface GetPropertiesVariables {
  filters?: PropertyFilters;
}

export const useGetPropertiesLazy = (): AsyncEventHandler<
  GetPropertiesVariables,
  Property[]
> => {
  const [queryFun, { loading }] = useLazyQuery(GET_PROPERTIES);

  const event = async (
    variables: GetPropertiesVariables,
  ): Promise<Property[]> => {
    const { data, errors } = await queryFun({
      variables,
      fetchPolicy: "no-cache",
    });

    if (errors) throw new Error(errors[0].message);

    if (data && Array.isArray(data.properties)) {
      return data.properties.map(
        (raw: any): Property => ({
          id: Number(raw.id),
          type: raw.type || "",
          name: raw.name || "",
          created_at: raw.created_at || "",
          updated_at: raw.updated_at || "",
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
