import "@tanstack/react-table";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData extends RowData, TValue> {
    className?: (row: Row<TData>) => string;
    allowedRoles?: string[];
    gridWidth?: string;
    ignoreRowClick?: boolean;
  }
  interface TableMeta<TData extends RowData> {
    // These must match what you pass into the 'meta' property of useReactTable
    rowActions?: unknown;
    selection?: {
      selected: string[];
      addManySelected: (a: string[]) => void;
      removeManySelected: (a: string[]) => void;
      addSelected: (a: string) => void;
      removeSelected: (a: string) => void;
    };
  }
}
