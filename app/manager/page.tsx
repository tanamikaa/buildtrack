import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { projectManagementRoles } from "@/lib/roles";
export default async function ManagerDashboard() { await requireRole(projectManagementRoles); redirect("/manager/projects"); }
