'use client';

import { useSuppliersScope } from '@inventory/contexts/suppliers';
import { SuppliersTable as Table } from '@inventory/reports/supplier';
import { Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';

export const SuppliersTable = () => {
  const { data: session } = useSession();
  const userRoles = session?.user?.roles;

  const {
    datas: { suppliers },
    loading: { suppliers: suppliersLoading },
    events: {
      supplier: {
        table: { rowActions },
      },
    },
  } = useSuppliersScope();

  if (suppliersLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full text-otuline/80 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-outline/80" />
        <p className="t-body-medium">Cargando...</p>
      </div>
    );
  }

  return (
    <Table
      rows={suppliers.data}
      roles={userRoles}
      handleMore={suppliers.loadMore}
      hasNext={suppliers.hasNextPage}
      rowActions={{
        edit: rowActions.open_edit,
        delete: {
          event: (id: number) => rowActions.delete.event({ id: String(id) }),
          loading: rowActions.delete.loading,
        },
      }}
    />
  );
};
