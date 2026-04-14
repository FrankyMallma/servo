import { Table } from "@tanstack/react-table";

// This generic helper extracts the actions with the correct type
export function getRowActions<T>(table: Table<any>): T {
  return table.options.meta?.rowActions as T;
}
