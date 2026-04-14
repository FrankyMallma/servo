"use client";

import { useInventoryScope } from "@inventory/contexts/inventory";

export const BtnLoadFromGoogleSheets = () => {
  const {
    datas: { prev_product_operations },
    events: {
      product_operation: { get_from_google_sheets },
    },
  } = useInventoryScope();

  if (prev_product_operations.length > 0) return null;

  return (
    <button
      onClick={() => get_from_google_sheets.event()}
      disabled={get_from_google_sheets.loading}
      className="px-5 h-8 bg-primary-container text-on-primary rounded-[8px] hover:bg-primary-container/90 transition-colors t-body-medium disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {get_from_google_sheets.loading ? "Cargando..." : "Google Sheets"}
    </button>
  );
};
