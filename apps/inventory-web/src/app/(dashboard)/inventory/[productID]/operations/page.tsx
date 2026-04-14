'use client';

import { FilterRangeDate, InputSelectLocation, Navigation } from '@inventory/components/inventory-operations/controls';
import { ProductOperationsTable } from '@inventory/components/inventory-operations/views';

export default function ProductOperationsPage() {
  // TODO: Extract productID from route params (params.productID) and pass to context/hooks
  // as per diagram hint: "Extract the productID from the Next.js route params (e.g., params.productID) and pass it to the context/hooks."

  return (
    <main className="flex flex-col w-full h-full bg-background overflow-hidden">
      {/* Header with title and navigation */}
      <header className="flex items-center justify-between px-8 h-15! shrink-0 bg-background">
        <h1 className="t-title-medium text-on-surface">Operaciones del producto</h1>
        <div className="flex items-center">
          <Navigation />
        </div>
      </header>

      {/* Line Divide */}
      <div className="w-full border-b border-outline/20 shrink-0"></div>

      {/* Content Area */}
      <div className="flex flex-col flex-1 overflow-hidden bg-background px-5 py-4 gap-6">
        {/* Filter/search bar */}
        <div className="flex justify-between w-full shrink-0">
          <FilterRangeDate />
          {/* El componente InputSelectLocation debería tener un placeholder como "Seleccionar Ubicación" */}
          <InputSelectLocation />
        </div>

        {/* Main content view */}
        <div className="flex-1 overflow-auto">
          <ProductOperationsTable />
        </div>
      </div>
    </main>
  );
}