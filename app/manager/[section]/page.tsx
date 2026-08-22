import { ManagementSection } from "@/components/management-section";
import { requireRole } from "@/lib/auth";
import { projectManagementRoles } from "@/lib/roles";
export default async function ManagerSection({ params, searchParams }: { params: { section: string }; searchParams?: { project?: string } }) { const access = await requireRole(projectManagementRoles); return <ManagementSection section={params.section} selectedProjectId={searchParams?.project} role={access.profile.role as "manager" | "project_manager" | "site_manager"}/>; }
