'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_LOCATIONS } from '@inventory/schemas/location';
import { SingleGraphQuery } from '@inventory/types/handlers';

export interface Location {
  id: number;
  name: string;
  parent_id: string;
  parent?: Location;
}

export const useGetLocations: SingleGraphQuery<void, Location[]> = () => {
  const [locations, setLocations] = useState<Location[]>([]);

  const { data, loading, error, refetch } = useQuery(GET_LOCATIONS, {
    fetchPolicy: 'cache-and-network',
  });

  useEffect(() => {
    if (data && Array.isArray(data.locations)) {
      const dataComputed = data.locations.map(
        (raw: any): Location => ({
          id: Number(raw.id),
          name: raw.name || '',
          parent_id: raw.parent_id || '',
          parent: raw.parent,
        }),
      );
      setLocations(dataComputed);
    }
  }, [data]);

  return {
    data: locations,
    loading,
    error,
    refetch: () => refetch(),
  };
};
