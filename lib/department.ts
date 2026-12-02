export const leadStatuses = ["new", "contacted", "site_visit", "estimate", "quotation", "negotiation", "won", "lost"] as const;
export const materialStatuses = ["pending", "approved", "ordered", "received", "rejected"] as const;
export const taskStatuses = ["todo", "in_progress", "blocked", "completed"] as const;
export const taskPriorities = ["low", "medium", "high", "urgent"] as const;

/** Postgres/PostgREST errors that mean "this table was never created" (migration not run). */
export function isMissingTable(error: { code?: string; message?: string } | null | undefined) {
  if (!error) return false;
  return error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache/i.test(error.message ?? "");
}

export const departmentModules = [
  { key: "sales", permission: "sales", title: "Sales", description: "Leads, follow-ups and customers.", href: "/management/sales", icon: "chart" },
  { key: "finance", permission: "finance", title: "Finance", description: "Invoices, payments and site expenses.", href: "/management/finance", icon: "wallet" },
  { key: "procurement", permission: "procurement", title: "Procurement", description: "Suppliers and material requests.", href: "/management/procurement", icon: "box" },
  { key: "workforce", permission: "workforce", title: "Workforce", description: "Workers, attendance, advances and salaries.", href: "/management/workforce", icon: "users" },
] as const;
export type DepartmentModuleKey = (typeof departmentModules)[number]["key"];
