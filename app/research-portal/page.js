import AdminDashboard from "@/components/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const authenticated = await isAdminAuthenticated();
  return {
    title: authenticated ? "Research Portal" : "Research Portal Login",
    description:
      "Restricted study investigator portal for viewing screening responses and logging offline classroom entries.",
    robots: { index: false, follow: false },
  };
}

export default async function ResearchPortalPage() {
  const authenticated = await isAdminAuthenticated();
  return <AdminDashboard initialAuthenticated={authenticated} />;
}
