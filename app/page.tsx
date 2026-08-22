import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";
import { dashboardFor } from "@/lib/roles";
export default async function HomePage() { const { profile } = await getCurrentProfile(); redirect(profile?.is_active ? dashboardFor(profile.role) : "/login"); }
