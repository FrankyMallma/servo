"use client";

import { useInventoryScope } from "@inventory/contexts/inventory";

export const TabSelectCategory = () => {
  const {
    handlers: {
      category: { select },
    },
    datas: { categories },
  } = useInventoryScope();

  // Función para manejar la selección y deselección
  const handleToggle = (id: string) => {
    // Si ya está seleccionado, lo deseleccionamos (enviamos null o string vacía según tu contexto)
    if (select.value === id) {
      select.update("");
    } else {
      select.update(id);
    }
  };

  return (
    // Contenedor principal con fondo gris claro y esquinas redondeadas
    <div className="flex items-center bg-outline-variant/32 rounded-[8px] w-fit">
      {categories.map((category) => {
        const idStr = String(category.id);
        const isSelected = select.value === idStr;

        return (
          <button
            key={category.id}
            onClick={() => handleToggle(idStr)}
            className={`px-6 py-1 rounded-[8px] transition-all duration-200 t-body-meidum ${
              isSelected
                ? "bg-primary-container text-on-primary"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {category.name}
          </button>
        );
      })}
    </div>
  );
};
