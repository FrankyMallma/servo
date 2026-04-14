"use client";

import { FC } from "react";
import { es } from "date-fns/locale";
import { SelectDateRange } from "@inventory/components/ui";
import { useInventoryOperationsScope } from "@inventory/contexts/inventory-operations";

export const FilterRangeDate: FC = () => {
  const {
    handlers: {
      product_operation: { date_range_filter },
    },
  } = useInventoryOperationsScope();

  return (
    <SelectDateRange
      date={date_range_filter.value}
      setDate={date_range_filter.update}
      locale={es}
      placeholder="Rango de fechas"
    />
  );
};