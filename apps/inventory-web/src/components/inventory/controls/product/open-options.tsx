"use client";

import { useSession } from "next-auth/react";
import { useInventoryScope } from "@inventory/contexts/inventory";
import {
  MenuOption,
  SelectOptions as SelectOptionsUI,
} from "@inventory/components/ui";

export const OpenOptions = () => {
  const { data: session } = useSession();
  const {
    loading: { products: loading },
    events: {
      product: { open_create },
      product_operation: { open_import },
    },
  } = useInventoryScope();
  const allowedRoles = ["Production"];
  const hasPermission = allowedRoles.some((role) =>
    session?.user.roles?.includes(role),
  );

  const menuOptions: MenuOption[] = [
    hasPermission && {
      label: "Nuevo Producto",
      onClick: () => open_create.event(),
      disabled: false,
    },
    hasPermission && {
      label: "Importar Operaciones",
      onClick: () => open_import.event(),
      disabled: false,
    },
  ].filter(Boolean) as MenuOption[];

  if (menuOptions.length === 0) return null;

  return (
    <SelectOptionsUI loadingOptions={loading || false} options={menuOptions} />
  );
};
