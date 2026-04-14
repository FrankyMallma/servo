'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSuppliersScope } from '@inventory/contexts/suppliers';
import { EditSupplier as Form } from '@inventory/forms/supplier/edit';
import { UpdateSupplierValues } from '@inventory/forms/supplier';

export const EditSupplier = () => {
  const searchParams = useSearchParams();
  const supplierID = searchParams.get('supplier_id');
  const [initialData, setInitalData] = useState<UpdateSupplierValues | null>(
    null,
  );
  const {
    loading: { suppliers: loading },
    events: {
      supplier: { edit, get },
    },
  } = useSuppliersScope();

  if (loading) return null;

  const handleEdit = async (values: UpdateSupplierValues) => {
    if (supplierID === null) return;
    await edit.event({ supplierID: parseInt(supplierID), values });
  };

  useEffect(() => {
    if (supplierID === null) return;
    (async () => {
      const data = await get.event({ id: supplierID });
      setInitalData(data);
    })();
  }, [supplierID]);

  return (
    <Form
      key={initialData?.company_name}
      initialData={initialData}
      onSubmit={{ event: handleEdit, loading: edit.loading }}
    />
  );
};
