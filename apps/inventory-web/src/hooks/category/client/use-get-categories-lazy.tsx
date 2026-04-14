'use client';

import { useLazyQuery } from '@apollo/client';
import { GET_CATEGORIES } from '@inventory/schemas/category';
import { AsyncEventHandler } from '@inventory/types/handlers';

export interface Category {
  id: number;
  name: string;
}

export const useGetCategoriesLazy = (): AsyncEventHandler<void, Category[]> => {
  const [queryFun, { loading }] = useLazyQuery(GET_CATEGORIES);

  const event = async (): Promise<Category[]> => {
    const { data, errors } = await queryFun();

    if (errors) throw new Error(errors[0].message);

    if (data && Array.isArray(data.categories)) {
      return data.categories.map(
        (raw: any): Category => ({
          id: Number(raw.id),
          name: raw.name || '',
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
