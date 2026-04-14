'use client';

import { Search } from 'lucide-react';
import { useSuppliersScope } from '../../../../contexts/suppliers';

export const SearchName = () => {
  const {
    handlers: {
      supplier: { search },
    },
  } = useSuppliersScope();

  return (
    <div className="relative flex items-center w-full t-body-medium">
      <input
        type="text"
        value={search.value}
        onChange={(e) => search.update(e.target.value)}
        placeholder="Buscar empresa..."
        // pr-10 asegura que el texto no se escriba debajo del icono
        className="w-full px-4 py-2 border border-outline/32 rounded-[8px] focus:outline-none focus:ring-1"
      />
      {/* Icono posicionado a la derecha */}
      <Search 
        className="absolute right-3 text-outline/50" 
        size={20} 
      />
    </div>
  );
};