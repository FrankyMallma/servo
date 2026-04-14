"use client";

import { FC, useState } from "react";

import { signOut } from "@inventory/utils/helpers";
import { useSession } from "next-auth/react";
import { MenuItem } from "@inventory/types";
import { cn } from "react-helpers";
import { ContactRound, BoxIcon, HomeIcon } from "lucide-react";
import {
  ChevronLeftIcon,
  SettingsIcon,
  SidebarItem,
} from "@inventory/components/ui";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "react-ui";

const iconMap: any = {
  Home: HomeIcon,
  Suppliers: ContactRound,
  Inventory: BoxIcon,
};

export const Menu: FC<{ data: MenuItem[] }> = ({ data }) => {
  const [menu, setMenu] = useState<boolean>(false);

  return (
    <aside
      className={cn(
        menu ? "w-52" : "w-15",
        "flex flex-col relative",
        "px-3 bg-primary-container",
        "border-r border-outline/20",
        "transition-all duration-500",
      )}
    >
      <div className="h-15 absolute left-0 w-full flex items-center justify-end px-3 ">
        <Button
          variant="none"
          size="none"
          className={cn(
            "size-5 relative",
            menu ? "bg-transparent right-0" : "bg-primary-container -right-6",
            "transition-all duration-500 cursor-pointer",
          )}
          onClick={() => setMenu(!menu)}
        >
          <ChevronLeftIcon
            className={cn(
              menu ? "rotate-0" : "rotate-180",
              "transition-all duration-500 text-on-primary size-4",
            )}
          />
        </Button>
      </div>
      {/* Bloque de Logo mejorado */}
      <div className="h-15 overflow-hidden flex items-center">
        <img
          className={cn(
            "h-8 w-auto object-contain transition-all duration-300",
            menu ? "ml-1" : "ml-0.5",
          )}
          // Se cambia el src dinámicamente según el estado menu
          src={menu ? "/logo_servotec-full.webp" : "/logo_servotec-icon.webp"}
          alt="Logo de la aplicación"
        />
      </div>
      <div className="pt-4 pb-8 flex flex-col gap-2 overflow-hidden grow justify-between ">
        <nav className="flex flex-col gap-2">
          {data.map((item) => {
            const Icon = iconMap[item.icon];
            return (
              <SidebarItem
                key={item.href}
                href={item.href}
                icon={Icon}
                label={item.label}
              />
            );
          })}
        </nav>

        <SettingsOptions collapsed={!menu} />
      </div>
    </aside>
  );
};

// const SETTINGS_LINKS = [
//   { label: "Asistencia", href: "/asistencia" },
//   { label: "Pagos", href: "/pagos" },
//   { label: "Gastos", href: "/gastos" },
// ];

interface SettingsOptionsProps {
  collapsed: boolean;
}

const SettingsOptions: FC<SettingsOptionsProps> = ({ collapsed }) => {
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();

  const handleLogout = async () => {
    setLoading(true);
    await signOut();
    setLoading(false);
  };

  const username = session?.user.name || "No user";

  const roles = session?.user.roles || [];
  const target = roles?.find((r) => r === "Production" || r === "Sales");

  const role = target || (roles.length > 0 ? "Unknown" : "No role");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            "flex items-center rounded-[8px] text-on-primary  hover:bg-white/10 outline-none ",
            // Si está colapsado: cuadrado y centrado. Si no: altura fija y padding
            collapsed
              ? "h-10 w-full justify-center "
              : "w-full h-10 px-4 gap-2 ",
          )}
        >
          {/* Contenedor del icono */}
          <div
            className={cn(
              "flex items-center justify-center transition-all duration-300 ",
              !collapsed && "items-center",
            )}
          >
            <SettingsIcon className="size-5" />
          </div>

          {/* Texto de Ajustes - solo visible si no está colapsado */}
          {!collapsed && (
            <span
              className={cn(
                "t-body-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-ou",
                collapsed
                  ? "opacity-0 w-0 scale-95"
                  : "opacity-100 w-auto scale-100",
              )}
            >
              Ajustes
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="p-2 w-57.5 gap-2 flex flex-col"
      >
        <div className="flex flex-col gap-1">
          <p className="t-body-medium text-on-surface">Perfil {role}</p>
          <p className="t-body-small text-outline/80">
            Iniciastes sesión con {username}
          </p>
        </div>

        {/* <div className="h-px bg-surface-variant rounded-full" /> */}
        {/* <div className="flex flex-col"> */}
        {/*   {SETTINGS_LINKS.map((link) => ( */}
        {/*     <Link */}
        {/*       key={link.href} */}
        {/*       className={cn( */}
        {/*         "flex items-center h-8 px-5", */}
        {/*         "rounded-md t-body-medium", */}
        {/*         "text-on-surface hover:bg-surface-variant/50", */}
        {/*         "transition-all duration-300", */}
        {/*       )} */}
        {/*       href={link.href} */}
        {/*     > */}
        {/*       {link.label} */}
        {/*     </Link> */}
        {/*   ))} */}
        {/* </div> */}
        <div className="h-px bg-outline/32 rounded-full" />
        <button
          className={cn(
            "flex w-full items-center h-8",
            "rounded-lg px-5 t-body-medium",
            "text-error hover:bg-error/10",
            "transition-all duration-300 cursor-pointer",
          )}
          onClick={handleLogout}
        >
          {loading ? "Cerrando sesión..." : "Cerrar sesión"}
        </button>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
