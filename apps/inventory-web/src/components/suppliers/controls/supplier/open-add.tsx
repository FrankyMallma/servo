"use client";

import { Plus } from "lucide-react"; // Importación necesaria para el icono
import { useSuppliersScope } from "@inventory/contexts/suppliers";

export const OpenAdd = () => {
  const {
    events: {
      supplier: { open_create },
    },
  } = useSuppliersScope();

  return (
    <button
      onClick={open_create.event}
      // Se añade 'flex items-center gap-2' para alinear icono y texto
      // Se añade 'rounded-full' para la forma de píldora
      // Se ajusta el color de fondo a un tono oscuro (slate-900)
      className="flex items-center gap-2 px-5 h-8 bg-primary-container text-on-primary rounded-[8px] hover:bg-primary-container/90 transition-colors t-body-medium"
    >
      <Plus size={20} className="text-on-primary" />
      Nuevo
    </button>
  );
};
