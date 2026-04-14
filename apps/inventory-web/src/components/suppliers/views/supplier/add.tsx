'use client';

import { useSuppliersScope } from '@inventory/contexts/suppliers';
import { AddSupplier as Form } from '@inventory/forms/supplier/add';

export const AddSupplier = () => {
  const {
    events: {
      supplier: { create },
    },
  } = useSuppliersScope();

  return <Form onSubmit={create} />;
};
