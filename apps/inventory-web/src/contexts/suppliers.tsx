'use client';

import { createContext, FC, PropsWithChildren, useContext } from 'react';
import { ApolloError } from '@apollo/client';
import {
  SingleEventHandler,
  AsyncEventHandler,
  SurfaceHandler,
  SearchHandler,
} from '@inventory/types/handlers';
import {
  SuppliersConnection,
  Supplier,
} from '@inventory/hooks/supplier/client/use-get-suppliers';
import { GetSupplierVariables } from '@inventory/hooks/supplier/client/use-get-supplier';
import { CreateSupplierValues } from '@inventory/forms/supplier';
import { UpdateSupplierValues } from '@inventory/forms/supplier';
import { DeleteSupplierVariables } from '@inventory/hooks/supplier/client/use-delete-supplier';

export interface SuppliersContextType {
  datas: {
    suppliers: SuppliersConnection;
  };
  loading: {
    suppliers: boolean;
  };
  error: ApolloError | Error | undefined | null;

  handlers: {
    supplier: {
      search: SearchHandler;
    };
  };

  events: {
    surface: SurfaceHandler;
    supplier: {
      open_create: SingleEventHandler<void>;
      create: AsyncEventHandler<CreateSupplierValues>;
      edit: AsyncEventHandler<{
        supplierID: number;
        values: UpdateSupplierValues;
      }>;
      get: AsyncEventHandler<GetSupplierVariables, Supplier | null>;
      table: {
        rowActions: {
          delete: AsyncEventHandler<DeleteSupplierVariables>;
          open_edit: SingleEventHandler<number>;
        };
      };
    };
  };
}

const SuppliersContext = createContext<SuppliersContextType | undefined>(
  undefined,
);

interface ProviderProps extends PropsWithChildren {
  value: SuppliersContextType;
}

export const SuppliersProvider: FC<ProviderProps> = ({ children, value }) => {
  return (
    <SuppliersContext.Provider value={value}>
      {children}
    </SuppliersContext.Provider>
  );
};

export const useSuppliersScope = () => {
  const context = useContext(SuppliersContext);

  if (context === undefined) {
    throw new Error(
      'useSuppliersScope must be used within a SuppliersProvider',
    );
  }

  return context;
};
