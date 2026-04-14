'use client';

import { FC } from 'react';
import {
  ProductPropertyItemCard,
  ProductPropertyItem,
  ItemActions,
} from './src/items-list';

interface ProductPropertiesListProps {
  rows: ProductPropertyItem[];
  roles?: string[];
  itemActions?: ItemActions;
}

export const ProductPropertiesList: FC<ProductPropertiesListProps> = ({
  rows,
  roles,
  itemActions,
}) => {
  // Estado Vacío centrado
  if (!rows.length) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[400px] h-full w-full">
        <span className="t-body-medium text-outline ">
          No hay propiedad asignadas
        </span>
      </div>
    );
  }

  // Lista de propiedades
  return (
    <div className="flex flex-col gap-3 w-full h-full">
      {rows.map((item) => (
        <ProductPropertyItemCard
          key={item.id}
          item={item}
          actions={itemActions}
          roles={roles}
        />
      ))}
    </div>
  );
};