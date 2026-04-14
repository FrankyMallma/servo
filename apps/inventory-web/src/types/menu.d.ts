type MenuIconKey = 'Home' | 'Expenses' | 'Periods';

export interface MenuItem {
  label: string;
  href: string;
  icon: MenuIconKey;
}
