import AdminDashboard from "@/components/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export default async function ResearchPortalPage() {
  const authenticated = await isAdminAuthenticated();
  return <AdminDashboard initialAuthenticated={authenticated} />;
}

