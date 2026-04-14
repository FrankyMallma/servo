"use client";

import { useMemo } from "react";
import { useInventoryScope } from "@inventory/contexts/inventory";
// Ajuste de ruta basado en tu arquitectura:
import { columns } from "../../../../reports/product_operation/src/columns-preview-table"; 

export const Summary = () => {
  const {
    datas: { prev_product_operations },
  } = useInventoryScope();

  // Ahora el import de 'columns' debería funcionar
  const visibleColumnCount = columns.length; 

  const count = prev_product_operations.length;
  // // Asumiendo que tu objeto tiene una propiedad 'has_error' o similar
  // const errorCount = prev_product_operations.filter((op: any) => op.has_error).length;

  if (count === 0) return null;

  return (
    <div className="flex items-center gap-4 p-4 bg-background shadow-sm">
      <span className="t-label-large text-on-surface">Resumen:</span>
      
      <div className="px-4 py-1.5 border border-outline-variant rounded-md t-label-medium text-on-surface">
        Columnas: {visibleColumnCount}
      </div>

      {/* <div className="px-4 py-1.5 bg-error text-on-error rounded-md t-label-medium">
        Filas con errores: {errorCount}
      </div> */}

      <div className="px-4 py-1.5 bg-tertiary-container text-on-tertiary-container rounded-md t-label-medium">
        Filas a importar: {count}
      </div>
    </div>
  );
};