import { isAdmin } from "@/lib/auth";
import { PersonalAdminLogin } from "@/components/personal-admin-login";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  return (await isAdmin()) ? children : <PersonalAdminLogin />;
}
