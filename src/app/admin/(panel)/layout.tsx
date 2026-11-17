import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { getPanelCounts } from "@/lib/panel";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const counts = await getPanelCounts();

  return (
    <AdminShell
      counts={{
        news: counts.news,
        products: counts.products,
        inbox: counts.messages,
      }}
      viewer={{
        name: session.admin.name,
        email: session.admin.email,
        role: session.admin.role,
      }}
    >
      {children}
    </AdminShell>
  );
}
