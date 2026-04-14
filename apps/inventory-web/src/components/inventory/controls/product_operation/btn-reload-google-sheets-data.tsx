"use client";

import { useInventoryScope } from "@inventory/contexts/inventory";
import { Button } from "react-ui"; // Importando desde tu librería
import { RefreshCw } from "lucide-react"; // Librería estándar de iconos en shadcn

export const BtnReloadGoogleSheetsData = () => {
  const {
    datas: { prev_product_operations },
    events: {
      product_operation: { get_from_google_sheets },
    },
  } = useInventoryScope();

  if (prev_product_operations.length === 0) return null;

  return (
    <Button
      variant="outline" // Asumiendo que tu Button tiene variant outline para el borde
      size="icon"       // Asumiendo que size="icon" hace que el botón sea cuadrado
      onClick={() => get_from_google_sheets.event()}
      disabled={get_from_google_sheets.loading}
      className="h-8 w-8 rounded-[8px] border-outline-variant/50 text-on-surface hover:bg-outline/10 transition-colors"
      title="Recargar datos"
    >
      <RefreshCw 
        className={`h-5 w-5 ${get_from_google_sheets.loading ? "animate-spin" : ""}`} 
      />
    </Button>
  );
};