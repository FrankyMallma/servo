"use client";

import { FC, useState, useRef } from "react";
import { Trash } from "lucide-react";
import { ProductProperty } from "@inventory/hooks/product_property/client";
import { AsyncEventHandler } from "@inventory/types/handlers";
import {
  UpdateProductPropertyVariables,
  DeleteProductPropertyVariables,
} from "@inventory/hooks/product_property/client";

export type ProductPropertyItem = ProductProperty;

export interface ItemActions {
  edit: AsyncEventHandler<UpdateProductPropertyVariables>;
  delete?: AsyncEventHandler<DeleteProductPropertyVariables>;
}

interface ProductPropertyItemCardProps {
  item: ProductPropertyItem;
  actions?: ItemActions;
  roles?: string[];
}

export const ProductPropertyItemCard: FC<ProductPropertyItemCardProps> = ({
  item,
  actions,
  roles,
}) => {
  const allowedRoles = ["Production"];
  const hasPermission = allowedRoles.some((role) => roles?.includes(role));
  const [currentValue, setCurrentValue] = useState(item.value || "");
  const preventBlurUpdate = useRef(false);

  const performUpdate = () => {
    if (!actions || currentValue === item.value) return;
    actions.edit.event({
      id: String(item.id),
      input: { value: currentValue },
    });
  };

  const handleBlur = () => {
    if (preventBlurUpdate.current) {
      preventBlurUpdate.current = false;
      return;
    }
    performUpdate();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      preventBlurUpdate.current = true;
      performUpdate();
      // Remove focus after Enter to trigger onBlur and skip update there
      e.currentTarget.blur();
      // Reset flag after a short delay to allow future blur updates
      setTimeout(() => {
        preventBlurUpdate.current = false;
      }, 200);
    }
  };

  const handleDelete = () => {
    if (!actions?.delete) return;
    actions.delete.event({ id: String(item.id) });
  };

  return (
    <div className="flex items-center gap-2 h-10 relative group">
      <span className="w-1/3 t-body-medium truncate text-on-surface">
        {item.property.name}
      </span>
      <input
        type={item.property.type}
        value={currentValue}
        onChange={(e) => setCurrentValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        disabled={actions?.edit.loading || !hasPermission}
        className="flex-1 bg-transparent border-b truncate border-outline/20 outline-none t-body-medium text-on-surface focus:border-primary transition-colors"
      />
      {actions?.delete && hasPermission && (
        <button
          onClick={handleDelete}
          disabled={actions.delete.loading || !hasPermission}
          className="text-error/70 p-0 size-8 hover:bg-error-container/12 hover:text-error disabled:text-outline text-center items-center flex justify-center rounded"
          title="Eliminar propiedad"
        >
          <Trash className="size-5" />
        </button>
      )}
    </div>
  );
};
