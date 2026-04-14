"use client";

import { Search } from "lucide-react";
import { useInventoryScope } from "@inventory/contexts/inventory";

export const SearchDescriptionOrCode = () => {
  const {
    handlers: {
      product: { search },
    },
  } = useInventoryScope();

  return (
    <div className="relative flex items-center w-full t-body-medium">
      <input
        type="text"
        value={search.value}
        onChange={(e) => search.update(e.target.value)}
        placeholder="Buscar por descripción o código..."
        className="w-full px-4 py-2 border border-outline/32 rounded-[8px] focus:outline-none focus:ring-1"
      />
      <Search className="absolute right-3 text-outline/50" size={20} />
    </div>
  );
};
