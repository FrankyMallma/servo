"use client";

import { FC, PropsWithChildren, useState } from "react";
import { X } from "lucide-react"; // Importamos el icono X para el cierre
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "react-ui";

interface ConfirmDeleteDialogProps extends PropsWithChildren {
  onConfirm: () => Promise<void>;
  title: string;
  description?: string;
}

export const ConfirmDeleteDialog: FC<ConfirmDeleteDialogProps> = ({
  onConfirm,
  title,
  description,
  children,
}) => {
  const [loading, setLoading] = useState(false);
  
  const handleClick = async () => {
    try {
      setLoading(true);
      await onConfirm();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="rounded-[20px] p-5 border-2 border-primary-container"> {/* Asegúrate del padding aquí */}
        {/* Botón de cerrar */}
        <div className="absolute right-4 top-5">
          <AlertDialogCancel className="border-0 bg-transparent hover:bg-transparent shadow-none p-0 h-auto">
            <X className="size-5! text-on-surface hover:text-outline!" />
          </AlertDialogCancel>
        </div>

        <AlertDialogHeader className="">
          <AlertDialogTitle className="text-center t-title-large! text-[22px] text-on-surface">
            {title}
          </AlertDialogTitle>
          {description && (
            <AlertDialogDescription className="text-center t-body-large! text-[16px] text-on-surface mt-2">
              {description}
            </AlertDialogDescription> 
          )}
        </AlertDialogHeader>

        {/* REEMPLAZAMOS AlertDialogFooter por un div flex */}
        <div className="pt-5 border-t border-outline/30 flex w-full gap-3">
          <AlertDialogCancel 
            className="flex-1 h-10 t-button border border-outline bg-transparent text-on-surface hover:bg-outline/12 m-0"
          >
            Cancelar
          </AlertDialogCancel>

          <AlertDialogAction
            className="flex-1 h-10 t-button bg-error! text-on-error hover:bg-error/70! m-0"
            onClick={handleClick}
            disabled={loading}
          >
            {loading ? "Procesando..." : "Eliminar"}
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};