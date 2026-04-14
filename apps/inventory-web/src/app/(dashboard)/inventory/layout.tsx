'use client';

import { InventoryProvider } from '@inventory/contexts/inventory';
import { useInventoryProduction } from '@inventory/contexts/use-inventory-production';

export default function InventoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = useInventoryProduction();
  return <InventoryProvider value={value}>{children}</InventoryProvider>;
}
