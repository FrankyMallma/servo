"use client";

import { useSession } from "next-auth/react";
import { useInventoryScope } from "@inventory/contexts/inventory";

export const BtnApplyProductsToGoogleSheets = () => {
  const { data: session } = useSession();
  const {
    events: {
      product: { apply_on_google_sheets },
    },
  } = useInventoryScope();

  const allowedRoles = ["Production"];
  const hasPermission = allowedRoles.some((role) =>
    session?.user.roles.includes(role),
  );
  if (!hasPermission) return null;

  return (
    <button
      onClick={() => apply_on_google_sheets.event()}
      disabled={apply_on_google_sheets.loading}
      className="px-5 h-8 bg-primary-container text-on-primary rounded-[8px] hover:bg-primary-container/90 transition-colors t-body-medium disabled:opacity-50 disabled:cursor-not-allowed "
    >
      {apply_on_google_sheets.loading
        ? "Enviando..."
        : "Enviar al Google Sheets"}
    </button>
  );
};
