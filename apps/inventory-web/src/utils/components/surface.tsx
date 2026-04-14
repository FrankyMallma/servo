"use client";

import { FC, PropsWithChildren } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Drawer as RootDrawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "react-ui"; // Your shadcn library
import { cn } from "helpers";

type DrawerSize = "sm" | "md" | "lg" | "xl" | "full";
interface SurfaceProps extends PropsWithChildren {
  id: string; // The unique ID (e.g., "daily_summary")
  title?: string;
  direction?: "top" | "bottom" | "left" | "right";
  size?: DrawerSize;
}

const sizeClasses: Record<DrawerSize, string> = {
  sm: "!w-[400px] !max-w-full",
  md: "!w-[600px] !max-w-full",
  lg: "!w-[900px] !max-w-full",
  xl: "!w-[1100px] !max-w-full",
  full: "!w-screen",
};

// className={cn("flex flex-col h-full", sizeClasses[size])}

export const Surface: FC<SurfaceProps> = ({
  id,
  title,
  children,
  direction = "bottom",
  size,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeId = searchParams.get("p");
  const pm = searchParams.get("pm"); // 's' for sheet, 'c' for center/dialog

  const isOpen = activeId === id;

  const isSheet = pm === "s";
  const isDialog = pm === "c";

  const close = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("p");
    params.delete("pm");
    // Optionally delete specific item IDs here too
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (isSheet) {
    return (
      <RootDrawer
        open={isOpen}
        onOpenChange={(open: boolean) => !open && close()}
        direction={direction}
      >
        <DrawerContent
          className={cn(
            direction === "bottom" && "max-h-[96vh]",
            direction === "right" && "h-screen",
            " flex flex-col",
            size && sizeClasses[size],
          )}
        >
          <div className="w-full  flex flex-col h-full overflow-hidden">
            {title && (
              <DrawerHeader className="border-b">
                <DrawerTitle>{title}</DrawerTitle>
              </DrawerHeader>
            )}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {isOpen && children}
            </div>
          </div>
        </DrawerContent>
      </RootDrawer>
    );
  }

  if (isDialog) {
    return (
      <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
        <DialogContent
          className={cn(
            "p-0 overflow-hidden border-2 border-surface-tint rounded-4xl",
          )}
        >
          <div className="flex flex-col max-h-[90vh]">
            {title && (
              <DialogHeader className="p-6 border-b">
                <DialogTitle className="t-headline-medium text-center">
                  {title}
                </DialogTitle>
              </DialogHeader>
            )}
            <div className="flex-1 overflow-y-auto p-6">
              {isOpen && children}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return null;
};
