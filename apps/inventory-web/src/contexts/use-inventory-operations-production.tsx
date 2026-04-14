"use client";

import { useParams } from "next/navigation";
import { InventoryOperationsContextType } from "./inventory-operations";
import { surfaceHandler } from "./features/surface";
import { selectDateRangeGeneric } from "./features/select-date-range";
import { selectGeneric } from "./features/select-param";
import {
  useGetProductOperations,
  useDeleteProductOperation,
  DeleteProductOperationVariables,
  ProductOperationsConnectionVariables,
} from "@inventory/hooks/product_operation/client";
import { useGetLocations } from "@inventory/hooks/location/client";
import { date_format } from "react-helpers";
import { toast } from "sonner";

export interface InventoryOperationsFeatureReturn
  extends InventoryOperationsContextType {}

export function useInventoryOperationsProduction(): InventoryOperationsFeatureReturn {
  const params = useParams();
  const productID = params?.productID as string | undefined;

  const surface = surfaceHandler();
  const dateRangeFilterHandler = selectDateRangeGeneric("date_from", "date_to");
  const locationFilterHandler = selectGeneric("location");

  // Query variables composition
  const variables: ProductOperationsConnectionVariables = {
    filters: {
      range_date:
        dateRangeFilterHandler.value?.from && dateRangeFilterHandler.value?.to
          ? {
              from: date_format(dateRangeFilterHandler.value.from),
              to: date_format(dateRangeFilterHandler.value.to),
            }
          : undefined,
      location: locationFilterHandler.value
        ? {
            id: locationFilterHandler.value,
          }
        : undefined,
      product: {
        id: productID || "",
      },
    },
  };

  // GraphQL queries
  const {
    data: productOperationsData,
    loading: productOperationsLoading,
    error: productOperationsError,
    refetch: refetchProductOperations,
  } = useGetProductOperations(variables);

  const {
    data: locationsData = [],
    loading: locationsLoading,
    error: locationsError,
  } = useGetLocations();

  // GraphQL mutations
  const { event: deleteProductOperationEvent, loading: deleteLoading } =
    useDeleteProductOperation();

  // Event wrappers with error handling & toast notifications
  const handleDelete = async (operationID: string) => {
    try {
      const deleteVariables: DeleteProductOperationVariables = {
        id: operationID,
      };
      await deleteProductOperationEvent(deleteVariables);
      toast.success("Operación eliminada con éxito");
      await refetchProductOperations?.();
    } catch (error) {
      if (error instanceof Error) toast.error(error.message);
    }
  };

  // Return context object matching interface
  return {
    datas: {
      product_operations: productOperationsData,
      locations: locationsData,
    },
    loading: {
      product_operations: productOperationsLoading,
      locations: locationsLoading,
    },
    error: {
      product_operations: productOperationsError,
      locations: locationsError,
    },
    handlers: {
      product_operation: {
        date_range_filter: dateRangeFilterHandler,
        location_filter: locationFilterHandler,
      },
    },
    events: {
      surface,
      product_operation: {
        delete: {
          event: handleDelete,
          loading: deleteLoading,
        },
      },
    },
  };
}
