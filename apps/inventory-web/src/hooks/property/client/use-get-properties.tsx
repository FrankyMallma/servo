"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_PROPERTIES } from "@inventory/schemas/property";
import { SingleGraphQuery } from "@inventory/types/handlers";

interface Property {
  id: number;
  name: string;
  type: string;
  created_at: string;
  updated_at: string;
}

export interface GetPropertiesVariables {
  search_name?: string;
}

export const useGetProperties: SingleGraphQuery<
  GetPropertiesVariables,
  Property[]
> = (variables) => {
  const [properties, setProperties] = useState<Property[]>([]);

  const { data, loading, error, refetch } = useQuery(GET_PROPERTIES, {
    variables,
    fetchPolicy: "cache-and-network",
  });

  useEffect(() => {
    if (data && Array.isArray(data.properties)) {
      const dataComputed = data.properties.map(
        (raw: any): Property => ({
          id: Number(raw.id),
          name: raw.name || "",
          type: raw.type || "",
          created_at: raw.created_at || "",
          updated_at: raw.updated_at || "",
        }),
      );
      setProperties(dataComputed);
    }
  }, [data]);

  return {
    data: properties,
    loading,
    error,
    refetch: (vars?: GetPropertiesVariables) => refetch(vars),
  };
};
