'use client';

import { createContext, FC, PropsWithChildren, useContext } from 'react';
import { ApolloError } from '@apollo/client';
import {
  SingleEventHandler,
  AsyncEventHandler,
  SurfaceHandler,
  SearchHandler,
  SelectRowsTableHandler,
} from '@inventory/types/handlers';
import { Property } from '@inventory/hooks/property/client';
import { Category } from '@inventory/hooks/category/client';
import {
  CreateProductValues,
  UpdateProductValues,
} from '@inventory/forms/product';
import {
  ProductsConnection,
  Product,
  GetProductVariables,
  DeleteProductVariables,
} from '@inventory/hooks/product/client';
import { PreviewProductOperation } from '@inventory/hooks/product_operation/client';
import {
  ProductProperty,
  CreateProductPropertyVariables,
  UpdateProductPropertyVariables,
} from '@inventory/hooks/product_property/client';
import { Supplier } from '@inventory/hooks/supplier/client';

export interface InventoryContextType {
  datas: {
    products: ProductsConnection;
    prev_product_operations: PreviewProductOperation[];
    categories: Category[];
    properties: Property[];
    product_properties: ProductProperty[];
  };
  loading: {
    products: boolean;
    categories: boolean;
    properties: boolean;
    product_properties: boolean;
  };
  error: {
    products: ApolloError | Error | undefined | null;
    categories: ApolloError | Error | undefined | null;
    properties: ApolloError | Error | undefined | null;
    product_properties: ApolloError | Error | undefined | null;
  };
  handlers: {
    product: {
      search: SearchHandler;
      selection: SelectRowsTableHandler;
    };
    category: {
      select: SearchHandler;
    };
  };
  events: {
    surface: SurfaceHandler;
    property: {
      gets: AsyncEventHandler<string, Property[]>;
      create: AsyncEventHandler<
        {
          name: string;
          type: string;
        },
        { id: string }
      >;
    };
    supplier: {
      gets: AsyncEventHandler<string, Supplier[]>;
    };
    category: {
      gets: AsyncEventHandler<string, Category[]>;
    };
    product_property: {
      gets: AsyncEventHandler<string, ProductProperty[]>;
      create: AsyncEventHandler<CreateProductPropertyVariables>;
      list: {
        itemActions: {
          edit: AsyncEventHandler<UpdateProductPropertyVariables>;
          delete: AsyncEventHandler<DeleteProductVariables>;
        };
      };
    };
    product: {
      apply_on_google_sheets: AsyncEventHandler<void, void>;
      open_create: SingleEventHandler<void>;
      create: AsyncEventHandler<CreateProductValues>;
      edit: AsyncEventHandler<{
        productID: number;
        values: UpdateProductValues;
      }>;
      get: AsyncEventHandler<GetProductVariables, Product>;
      table: {
        rowActions: {
          open_properties: SingleEventHandler<number>;
          delete: AsyncEventHandler<DeleteProductVariables>;
          open_edit: SingleEventHandler<number>;
          go_to_operations: SingleEventHandler<number>;
        };
      };
    };
    product_operation: {
      open_import: SingleEventHandler<void>;
      get_from_google_sheets: AsyncEventHandler<void>;
      cancel_google_sheets: SingleEventHandler<void>;
      redirect_to_google_sheets: SingleEventHandler<void>;
      import: AsyncEventHandler<void>;
    };
  };
}

const InventoryContext = createContext<InventoryContextType | undefined>(
  undefined,
);

interface ProviderProps extends PropsWithChildren {
  value: InventoryContextType;
}

export const InventoryProvider: FC<ProviderProps> = ({ children, value }) => {
  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventoryScope = () => {
  const context = useContext(InventoryContext);

  if (context === undefined) {
    throw new Error(
      'useInventoryScope must be used within a InventoryProvider',
    );
  }

  return context;
};
