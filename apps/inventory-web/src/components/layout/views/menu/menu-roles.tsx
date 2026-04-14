'use server';

import { FC } from 'react';
import { auth } from '@inventory/utils/auth';
import { Menu } from './menu';
import { getAuthorizedPages } from '@inventory/utils/permission';
import { MenuIconKey } from '@inventory/types';

interface MenuRolesProps {}

export const MenuRoles: FC<MenuRolesProps> = async () => {
  const session = await auth();
  const menuItems = await getAuthorizedPages(session?.user.roles || []);

  return (
    <Menu
      data={menuItems
        .filter((i) => !!i.label && !!i.path && !!i.icon)
        .map((i) => ({
          label: i.label || '',
          href: i.path?.split(':')[0] || '',
          icon: i.icon as MenuIconKey,
        }))}
    />
  );
};
