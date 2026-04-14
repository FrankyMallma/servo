"use client";

import { createContext, FC, PropsWithChildren, useContext } from "react";
import { ApolloError } from "@apollo/client";
import {
  AsyncEventHandler,
  SurfaceHandler,
  SearchHandler,
  SelectDateRangeHandler,
} from "@inventory/types/handlers";
import { ProductOperationsConnection } from "@inventory/hooks/product_operation/client";
import { Location } from "@inventory/hooks/location/client/use-get-locations";

export interface InventoryOperationsContextType {
  datas: {
    product_operations: ProductOperationsConnection;
    locations: Location[];
  };
  loading: {
    product_operations: boolean;
    locations: boolean;
  };
  error: {
    product_operations: ApolloError | Error | undefined | null;
    locations: ApolloError | Error | undefined | null;
  };
  handlers: {
    product_operation: {
      date_range_filter: SelectDateRangeHandler;
      location_filter: SearchHandler;
    };
  };
  events: {
    surface: SurfaceHandler;
    product_operation: {
      delete: AsyncEventHandler<string>;
    };
  };
}

const InventoryOperationsContext = createContext<
  InventoryOperationsContextType | undefined
>(undefined);

interface ProviderProps extends PropsWithChildren {
  value: InventoryOperationsContextType;
}

export const InventoryOperationsProvider: FC<ProviderProps> = ({
  children,
  value,
}) => {
  return (
    <InventoryOperationsContext.Provider value={value}>
      {children}
    </InventoryOperationsContext.Provider>
  );
};

export const useInventoryOperationsScope = () => {
  const context = useContext(InventoryOperationsContext);

  if (context === undefined) {
    throw new Error(
      "useInventoryOperationsScope must be used within a InventoryOperationsProvider",
    );
  }

  return context;
};
