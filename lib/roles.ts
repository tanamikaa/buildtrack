export const roles = [
  "admin",
  "manager",
  "sales_manager",
  "sales_executive",
  "project_manager",
  "site_manager",
  "finance_manager",
  "purchase_manager",
  "hr_manager",
  "worker",
] as const;

// The legacy manager role remains readable for existing accounts and routes,
// but new assignments use the department roles below.
export const assignableRoles = [
  "admin",
  "sales_manager",
  "sales_executive",
  "project_manager",
  "site_manager",
  "finance_manager",
  "purchase_manager",
  "hr_manager",
  "worker",
] as const;

export type AssignableRole = (typeof assignableRoles)[number];

export type Role = (typeof roles)[number];

export const departmentRoles: Role[] = [
  "sales_manager",
  "sales_executive",
  "project_manager",
  "site_manager",
  "finance_manager",
  "purchase_manager",
  "hr_manager",
];

export const managementRoles: Role[] = ["manager", ...departmentRoles];

export type PermissionAction = "view" | "create" | "edit" | "delete" | "approve";
export type PermissionModule = "users" | "sales" | "projects" | "operations" | "finance" | "procurement" | "workforce";

export function dashboardFor(role: Role) {
  if (role === "admin") return "/admin";
  if (["manager", "project_manager", "site_manager"].includes(role)) return "/manager";
  if (role === "worker") return "/worker";
  return "/management";
}

export const projectManagementRoles: Role[] = ["manager", "project_manager", "site_manager"];
