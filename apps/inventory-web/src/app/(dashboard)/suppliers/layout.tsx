'use client';

import { SuppliersProvider } from '@inventory/contexts/suppliers';
import { useSuppliersProduction } from '@inventory/contexts/use-suppliers-production';

export default function SuppliersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = useSuppliersProduction();
  return <SuppliersProvider value={value}>{children}</SuppliersProvider>;
}
