'use client';

import { useInventoryScope } from '@inventory/contexts/inventory';

export const BtnRedirectToGoogleSheets = () => {
  const {
    datas: { prev_product_operations },
    events: {
      product_operation: { redirect_to_google_sheets },
    },
  } = useInventoryScope();

  if (prev_product_operations.length > 0) {
    return null;
  }

  return (
    <button
      onClick={() => redirect_to_google_sheets.event()}
      className="text-outline hover:text-primary-container t-body-medium"
    >
      Ir a Google Sheets
    </button>
  );
};
