'use client';

import { SuppliersContextType } from '@inventory/contexts/suppliers';
import { surfaceHandler } from '@inventory/contexts/features/surface';
import { searchGeneric } from '@inventory/contexts/features/search-param';
import {
  useGetSuppliers,
  useCreateSupplier,
  useUpdateSupplier,
  useDeleteSupplier,
  useGetSupplierLazy,
  type SuppliersConnectionVariables,
} from '@inventory/hooks/supplier/client';
import { CreateSupplierValues } from '@inventory/forms/supplier';
import { UpdateSupplierValues } from '@inventory/forms/supplier';
import { DeleteSupplierVariables } from '@inventory/hooks/supplier/client/use-delete-supplier';

export interface SuppliersFeatureReturn extends SuppliersContextType {}

export function useSuppliersProduction(): SuppliersFeatureReturn {
  // URL‑based state handlers
  const surface = surfaceHandler();
  const searchHandler = searchGeneric('search_name');

  // Query variables composition
  const variables: SuppliersConnectionVariables = {
    filters: {
      search_name_or_ruc: searchHandler.value,
    },
    first: 45,
  };

  // GraphQL queries
  const {
    data: suppliersData,
    loading: suppliersLoading,
    error: suppliersError,
    refetch: refetchSuppliers,
  } = useGetSuppliers(variables);

  // GraphQL mutations
  const { event: createSupplierEvent, loading: createLoading } =
    useCreateSupplier();
  const { event: updateSupplierEvent, loading: updateLoading } =
    useUpdateSupplier();
  const { event: deleteSupplierEvent, loading: deleteLoading } =
    useDeleteSupplier();
  const { event: getSupplierEvent, loading: getLoading } = useGetSupplierLazy();

  // Event wrappers with error handling & toast notifications
  const handleCreate = async (values: CreateSupplierValues) => {
    try {
      await createSupplierEvent({
        company_name: values.company_name,
        contact: values.contact,
      });
      // toast.success("Supplier created successfully");
      surface.close();
      await refetchSuppliers?.(variables);
    } catch (error) {
      if (error instanceof Error) {
        // toast.error(error.message);
        console.error(error.message);
      }
    }
  };

  const handleEdit = async ({
    supplierID,
    values,
  }: {
    supplierID: number;
    values: UpdateSupplierValues;
  }) => {
    try {
      await updateSupplierEvent({
        id: String(supplierID),
        input: {
          company_name: values.company_name,
          contact: values.contact,
        },
      });
      // toast.success("Supplier updated successfully");
      surface.close();
      await refetchSuppliers?.(variables);
    } catch (error) {
      if (error instanceof Error) {
        // toast.error(error.message);
        console.error(error.message);
      }
    }
  };

  const handleDelete = async (deleteVars: DeleteSupplierVariables) => {
    try {
      await deleteSupplierEvent(deleteVars);
      // toast.success("Supplier deleted successfully");
      await refetchSuppliers?.(variables);
    } catch (error) {
      if (error instanceof Error) {
        // toast.error(error.message);
        console.error(error.message);
      }
    }
  };

  const handleOpenCreate = () => {
    surface.open('create-supplier', { mode: 'c' });
  };

  const handleOpenEdit = (id: number) => {
    surface.open('edit-supplier', {
      mode: 'c',
      params: { supplier_id: String(id) },
    });
  };

  // Return context object matching interface
  return {
    datas: {
      suppliers: suppliersData,
    },
    loading: {
      suppliers: suppliersLoading,
    },
    error: suppliersError,

    handlers: {
      supplier: {
        search: searchHandler,
      },
    },

    events: {
      surface,
      supplier: {
        open_create: {
          event: handleOpenCreate,
        },
        create: {
          event: handleCreate,
          loading: createLoading,
        },
        edit: {
          event: handleEdit,
          loading: updateLoading,
        },
        get: {
          event: getSupplierEvent,
          loading: getLoading,
        },
        table: {
          rowActions: {
            delete: {
              event: handleDelete,
              loading: deleteLoading,
            },
            open_edit: {
              event: handleOpenEdit,
            },
          },
        },
      },
    },
  };
}
