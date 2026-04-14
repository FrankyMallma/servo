'use client';

import { useInventoryScope } from '@inventory/contexts/inventory';
import { AddProduct as Form } from '@inventory/forms/product/add';
import { AsyncEventHandler } from '@inventory/types/handlers';

export const AddProduct = () => {
  const {
    events: {
      product: { create },
      category: { gets: getCategories },
      supplier: { gets: getSuppliers },
    },
  } = useInventoryScope();

  const mappedGetCategories: AsyncEventHandler<
    string,
    { value: string; label: string }[]
  > = {
    event: async (input) => {
      const categories = await getCategories.event(input);
      return categories.map((cat) => ({
        value: String(cat.id),
        label: cat.name,
      }));
    },
    loading: getCategories.loading,
  };

  const mappedGetSuppliers: AsyncEventHandler<
    string,
    { value: string; label: string }[]
  > = {
    event: async (input) => {
      const suppliers = await getSuppliers.event(input);
      return suppliers.map((sup) => ({
        value: String(sup.id),
        label: sup.company_name,
      }));
    },
    loading: getSuppliers.loading,
  };

  return (
    <Form
      onSubmit={create}
      getCategories={mappedGetCategories}
      getSuppliers={mappedGetSuppliers}
    />
  );
};
