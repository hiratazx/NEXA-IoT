import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { getInboxStats } from "@/lib/messages";
import { getNewsStats } from "@/lib/news";
import { getProductCount } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const [news, inbox, products] = await Promise.all([
    getNewsStats(),
    getInboxStats(),
    getProductCount(),
  ]);

  return (
    <AdminShell
      counts={{ news: news.total, products, inbox: inbox.messages }}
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
