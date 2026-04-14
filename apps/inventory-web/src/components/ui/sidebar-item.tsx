'use client';

import { FC, SVGAttributes } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from 'react-helpers';

interface SidebarItemProps {
  href: string;
  icon: FC<SVGAttributes<SVGSVGElement>>;
  label: string;
}

export const SidebarItem: FC<SidebarItemProps> = ({
  href,
  icon: Icon,
  label,
}) => {
  const pathname = usePathname();

  const getActive = (url: string) => {
    if (url === '/') {
      return pathname === '/';
    }
    return pathname === url || pathname.startsWith(`${url}/`);
  };

  const isActive = getActive(href);

  return (
    <Link
      key={href}
      className={cn(
        'flex h-8 rounded-[8px] items-center transition-colors duration-200 gap-2 px-2',
        // Fondo amarillo neón cuando está activo, texto oscuro
        isActive 
          ? 'bg-tertiary-container text-black t-label-medium!' 
          : 'text-on-primary hover:bg-on-primary/10 '
      )}
      href={href}
    >
      <div className=" flex items-center justify-center">
        <Icon className="size-5" />
      </div>
      <span className="t-body-medium! ">{label}</span>
    </Link>
  );
};