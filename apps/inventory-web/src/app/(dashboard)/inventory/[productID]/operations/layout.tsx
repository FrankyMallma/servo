"use client";
import { InventoryOperationsProvider } from "@inventory/contexts/inventory-operations";
import { useInventoryOperationsProduction } from "@inventory/contexts/use-inventory-operations-production";

export default function InventoryOperationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = useInventoryOperationsProduction();
  return (
    <InventoryOperationsProvider value={value}>
      {children}
    </InventoryOperationsProvider>
  );
}
