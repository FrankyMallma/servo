"use client";

import { FC } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "react-ui";
import { useInventoryOperationsScope } from "@inventory/contexts/inventory-operations";
import { cn } from "helpers";

export const InputSelectLocation: FC = () => {
  const {
    datas: { locations },
    handlers: {
      product_operation: { location_filter },
    },
  } = useInventoryOperationsScope();

  // Función para manejar la limpieza del filtro
  const handleValueChange = (val: string) => {
    if (val === "all") {
      // Envía un string vacío, null o undefined según lo que espere tu backend/estado para resetear
      location_filter.update(""); 
    } else {
      location_filter.update(val);
    }
  };

  return (
    <Select
      // Si no hay filtro, seleccionamos "all" por defecto
      value={location_filter.value ? String(location_filter.value) : "all"}
      onValueChange={handleValueChange}
    >
      <SelectTrigger
        className={cn(
          "w-[250px] !h-8 px-3 bg-background border border-outline/30 text-outline/60 t-body-medium rounded-[8px]",
        )}
      >
        <SelectValue placeholder="Seleccionar locación" />
      </SelectTrigger>

      <SelectContent
        position="popper"
        align="end"
        className="w-full bg-background border-outline/32 text-on-surface rounded-[5px] p-2"
      >
        {/* NUEVA OPCIÓN: Permite al usuario resetear el filtro */}
        <SelectItem
          value="all"
          className={cn(
            "t-title-small w-full px-3 h-[32px] justify-left cursor-pointer !hover:bg-outline/20 transition-colors text-on-surface uppercase" // Ligeramente diferente para destacar que es el reseteo
          )}
        >
          Todas las locaciones
        </SelectItem>

        {locations.map((location) => (
          <SelectItem
            key={location.id}
            value={String(location.id)}
            className={cn(
              "t-body-medium w-full px-3 h-[32px] justify-left cursor-pointer !hover:bg-outline/20 transition-colors"
            )}
          >
            {location.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};