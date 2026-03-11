import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowed={["ADMIN", "DONOR", "HOSPITAL"]}>
      <DashboardShell>{children}</DashboardShell>
    </RoleGuard>
  );
}
