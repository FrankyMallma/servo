"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { SurfaceHandler, ViewMode, OpenOptions } from "../../types/handlers";

export function surfaceHandler(): SurfaceHandler {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeId = searchParams.get("p");
  const activeMode = (searchParams.get("pm") as ViewMode) || "s"; // Default to drawer

  /**
   * @param id The ID of the view (e.g., "daily_summary")
   * @param options mode ('s' or 'c') and any extra params
   */
  const open = (id: string, options?: OpenOptions) => {
    const params = new URLSearchParams(searchParams.toString());

    // Set View ID
    params.set("p", id);

    // Set Mode (defaults to 's' if not provided)
    params.set("pm", options?.mode || "s");

    // Handle extra params (e.g., product_id=123)
    if (options?.params) {
      Object.entries(options.params).forEach(([key, value]) => {
        params.set(key, value);
      });
    }

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const close = (keysToRemove: string[] = []) => {
    const params = new URLSearchParams(searchParams.toString());

    // 1. Always remove the standard view parameters
    params.delete("p");
    params.delete("pm");

    // 2. Remove any extra custom keys provided in the array
    if (keysToRemove.length > 0) {
      keysToRemove.forEach((key) => params.delete(key));
    }

    // 3. Navigate to the cleaned URL
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const isOpen = (id: string) => activeId === id;

  return {
    activeId,
    activeMode,
    open,
    close,
    isOpen,
  };
}
