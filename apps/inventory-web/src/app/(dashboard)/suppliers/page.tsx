'use client';

import {
  OpenAdd,
  SearchName,
} from '@inventory/components/suppliers/controls/supplier';
import {
  SuppliersTable,
  AddSupplier,
  EditSupplier,
} from '@inventory/components/suppliers/views/supplier';
import { Surface } from '@inventory/utils/components/surface';

export default function SuppliersPage() {
  return (
    <main className="flex flex-col w-full h-full bg-background overflow-hidden">
      {/* Surface for create supplier dialog */}
      <Surface id="create-supplier" size="lg">
        <div className="w-full h-full overflow-hidden">
          <AddSupplier />
        </div>
      </Surface>

      {/* Surface for edit supplier dialog */}
      <Surface id="edit-supplier" size="lg">
        <div className="w-full h-full overflow-hidden">
          <EditSupplier />
        </div>
      </Surface>

      {/* Header with title and action controls */}
      <header className="flex items-center justify-between shrink-0 px-8 h-15! ">
        <h1 className="t-title-medium text-on-surface">Proveedores</h1>
        <div className="flex items-center gap-4">
          <OpenAdd />
        </div>
      </header>

      {/* Line Divide */}
      <div className='border border-outline/20 shrink-0'></div>

      {/* Content Area */}
      <div className="px-5 py-4 flex flex-col flex-1 gap-6 overflow-hidden">
        {/* Filter/search bar */}
        <div className="flex justify-start w-full">
          <SearchName />
        </div>

        {/* Main content view */}
        <div className="flex-1 overflow-auto">
          <SuppliersTable />
        </div>
      </div>
    </main>
  );
}
