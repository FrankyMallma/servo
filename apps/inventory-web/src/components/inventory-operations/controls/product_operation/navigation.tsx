"use client";

import { FC } from "react";
import Link from "next/link";
import { ChevronLeftIcon } from "@inventory/components/ui";

export const Navigation: FC = () => {
  return (
    <nav className="flex items-center gap-2">
      <Link
        href="/inventory"
        className="inline-flex items-center gap-1 text-on-surface/60 hover:text-on-surface t-body-medium"
      >
        <ChevronLeftIcon className="size-4" />
        Volver al inventario
      </Link>
    </nav>
  );
};