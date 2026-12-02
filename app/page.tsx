import { redirect } from "next/navigation";
import { Landing } from "@/components/landing";
import { getCurrentProfile } from "@/lib/auth";
import { dashboardFor } from "@/lib/roles";

// Signed-in users go straight to their dashboard; everyone else sees the landing page.
export default async function HomePage() {
  const { profile } = await getCurrentProfile();
  if (profile?.is_active) redirect(dashboardFor(profile.role));
  return <Landing />;
}
