"use client";

import { useSession } from "next-auth/react";
import { useInventoryScope } from "@inventory/contexts/inventory";
import { ProductPropertiesList as Report } from "@inventory/reports/product_property";

export const ProductProperties = () => {
  const { data: session } = useSession();
  const userRoles = session?.user?.roles;
  const {
    datas: { product_properties: rows },
    loading: { product_properties: loading },
    events: {
      product_property: {
        list: { itemActions },
      },
    },
  } = useInventoryScope();

  const isPrice = (name: string) => name.toLowerCase().includes("price");

  const priceProperties = rows.filter((row) => isPrice(row.property.name));
  const generalProperties = rows.filter((row) => !isPrice(row.property.name));

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full text-outline/80 gap-3">
        <div className="w-8 h-8 animate-spin rounded-full border-2 border-outline/80 border-t-transparent" />
        <p className="t-body-medium">Cargando...</p>
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="text-center py-8 t-body-medium text-outline">
        No hay propiedades asignadas.
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-8">
      <div className="border border-outline/32 rounded-xl overflow-hidden bg-surface">
        <div
          className={`bg-secondary text-white px-4 h-10 flex justify-between items-center`}
        >
          <h3 className="t-title-small ">Precios</h3>
        </div>
        <div className="p-4 flex flex-col gap-10">
          <Report
            rows={priceProperties}
            roles={userRoles}
            itemActions={{ edit: itemActions.edit }}
          />
        </div>
      </div>
      <div className="border border-outline/32 rounded-xl overflow-hidden bg-surface">
        <div
          className={`bg-outline text-white px-4 h-10 flex justify-between items-center`}
        >
          <h3 className="t-title-small">Propiedades Generales</h3>
        </div>
        <div className="p-4 flex flex-col gap-2">
          <Report
            rows={generalProperties}
            roles={userRoles}
            itemActions={itemActions}
          />
        </div>
      </div>
    </div>
  );
};
