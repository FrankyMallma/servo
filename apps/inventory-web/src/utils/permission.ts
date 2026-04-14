import { AppResource, UserRole } from "@inventory/types";

export const getAuthorizedPages = async (roles: UserRole[]) => {
  const appResources = await getAppResources();
  return appResources
    .filter(
      (r) =>
        r.type === "page" &&
        roles
          .flatMap((role) => r.roles.includes(role) || [])
          .reduce((a, b) => a || b, false),
    )
    .map((r) => ({
      name: r.name,
      path: r.metadata?.path,
      label: r.metadata?.label,
      icon: r.metadata?.icon,
      priority: r.metadata?.priority || 0,
    }))
    .sort((a, b) => a.priority - b.priority);
};

export const getResourceByPath = async (
  pathname: string,
): Promise<AppResource | undefined> => {
  const appResources = await getAppResources();

  return appResources.find((r) => {
    // 1. Filter out non-page resources
    if (r.type !== "page" || !r.metadata?.path) return false;

    // 2. Check Exact Match (Fastest)
    if (r.metadata.path === pathname) return true;

    // 3. Check Dynamic Match using Regex
    if (r.metadata.path.includes(":") || r.metadata.path.includes("*")) {
      try {
        // Convert Next.js path syntax to Regex
        // e.g., "/inventory/:id/operations" -> /^\/inventory\/[^\/]+\/operations$/
        const regexPattern = r.metadata.path
          .replace(/:[^\s/]+/g, "([^/]+)") // Match dynamic segments (:id)
          .replace(/\*/g, ".*"); // Match wildcards (*)

        const pattern = new RegExp(`^${regexPattern}$`);
        return pattern.test(pathname);
      } catch (error) {
        console.error(`Invalid Route Pattern: ${r.metadata.path}`, error);
        return false;
      }
    }

    return false;
  });
};

export const getAppResources = async (): Promise<AppResource[]> => {
  return new Promise((res, _rej) => {
    res([
      {
        type: "page",
        name: "page.home",
        roles: ["Production", "Sales"],
        metadata: {
          path: "/",
          label: "Inicio",
          icon: "Home",
          priority: 1,
        },
      },
      {
        type: "page",
        name: "page.suppliers",
        roles: ["Production"],
        metadata: {
          path: "/suppliers",
          label: "Proveedores",
          icon: "Suppliers",
          priority: 1,
        },
      },
      {
        type: "page",
        name: "page.inventory",
        roles: ["Production", "Sales"],
        metadata: {
          path: "/inventory",
          label: "Inventario",
          icon: "Inventory",
          priority: 1,
        },
      },
      {
        type: "page",
        name: "page.inventory_operations",
        roles: ["Production", "Sales"],
        metadata: {
          path: "/inventory/:productID/operations",
          priority: 2,
        },
      },
    ]);
  });
};
