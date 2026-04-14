'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { SearchHandler } from '../../types/handlers';

export function selectGeneric(param: string): SearchHandler {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [value, setValue] = useState(() => searchParams.get(param) || '');

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    value ? params.set(param, value) : params.delete(param);
    router.push(`${pathname}?${params.toString()}`);
  }, [value]);

  const handler: SearchHandler = {
    value: value,
    update: (a: string) => setValue(a),
  };

  return handler;
}
