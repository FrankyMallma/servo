export type ResourceType = "page" | "component" | "hook" | "tab" | "action";

// Define your available roles
export type UserRole = "Production" | "Sales";

export interface ResourceMetadata {
  path?: string; // Only for type: 'page'
  icon?: string; // Name of the icon component
  label?: string; // For sidebar/tabs UI
  description?: string; // Helper text
  [key: string]: any; // Allow custom props
  priority?: number; // Helper text
}

export interface AppResource {
  type: ResourceType;
  name: string; // Unique identifier (e.g., 'page.dashboard', 'btn.delete')
  roles: UserRole[]; // Who can access this?
  metadata?: ResourceMetadata;
}
