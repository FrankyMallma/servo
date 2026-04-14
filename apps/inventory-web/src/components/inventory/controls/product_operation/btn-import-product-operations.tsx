'use client';

import { useInventoryScope } from '@inventory/contexts/inventory';

export const BtnImportProductOperations = () => {
  const {
    datas: { prev_product_operations },
    events: {
      product_operation: { import: importOps },
    },
  } = useInventoryScope();

  if (prev_product_operations.length === 0) {
    return null;
  }

  return (
    <button
      onClick={() => importOps.event()}
      disabled={importOps.loading}
      className="px-5 h-8 bg-primary-container text-on-primary rounded-[8px] hover:bg-primary-container/90 transition-colors t-body-medium disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {importOps.loading ? 'Importando...' : 'Importar'}
    </button>
  );
};
