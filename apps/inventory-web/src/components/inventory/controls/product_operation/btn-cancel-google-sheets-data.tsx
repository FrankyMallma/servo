'use client';

import { useInventoryScope } from '@inventory/contexts/inventory';
import { X } from 'lucide-react';

export const BtnCancelGoogleSheetsData = () => {
  const {
    datas: { prev_product_operations },
    events: {
      product_operation: { cancel_google_sheets },
    },
  } = useInventoryScope();

  if (prev_product_operations.length === 0) return null;

  return (
    <button
      onClick={() => cancel_google_sheets.event()}
      className="h-8 w-8 rounded-[8px] border border-outline-variant/50 text-on-surface hover:bg-outline/10 transition-colors flex items-center justify-center"
      title="Cancelar datos de Google Sheets"
    >
      <X className="h-5 w-5" />
    </button>
  );
};
