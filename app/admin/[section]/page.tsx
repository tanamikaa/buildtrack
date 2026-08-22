import { ManagementSection } from "@/components/management-section";
import { requireRole } from "@/lib/auth";
import { redirect } from "next/navigation";
export default async function AdminSection({ params }: { params: { section: string } }) { await requireRole(["admin"]); if (params.section === "users") redirect("/admin/users"); return <ManagementSection section={params.section} role="admin"/>; }
