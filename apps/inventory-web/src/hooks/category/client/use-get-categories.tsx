'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_CATEGORIES } from '@inventory/schemas/category';
import { SingleGraphQuery } from '@inventory/types/handlers';

export interface Category {
  id: number;
  name: string;
}

export const useGetCategories: SingleGraphQuery<void, Category[]> = () => {
  const [categories, setCategories] = useState<Category[]>([]);

  const { data, loading, error, refetch } = useQuery(GET_CATEGORIES, {
    fetchPolicy: 'cache-and-network',
  });

  useEffect(() => {
    if (data && Array.isArray(data.categories)) {
      const dataComputed = data.categories.map(
        (raw: any): Category => ({
          id: Number(raw.id),
          name: raw.name || '',
        }),
      );
      setCategories(dataComputed);
    }
  }, [data]);

  return {
    data: categories,
    loading,
    error,
    refetch: () => refetch(),
  };
};
