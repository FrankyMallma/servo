'use client';

import { useState } from 'react';
import { SelectRowsTableHandler } from '../../types/handlers';

export function selectRowsTable(): SelectRowsTableHandler {
  const [selected, setSelected] = useState<string[]>([]);

  const addManySelected = (ids: string[]) => {
    setSelected((prev) => [...prev, ...ids.filter((id) => !prev.includes(id))]);
  };

  const removeManySelected = (ids: string[]) => {
    setSelected((prev) => prev.filter((id) => !ids.includes(id)));
  };

  const addSelected = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const removeSelected = (id: string) => {
    setSelected((prev) => prev.filter((selectedId) => selectedId !== id));
  };

  return {
    selected,
    addManySelected,
    removeManySelected,
    addSelected,
    removeSelected,
  };
}
