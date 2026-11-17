import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { getInboxStats } from "@/lib/messages";
import { getNewsStats } from "@/lib/news";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [news, inbox] = await Promise.all([getNewsStats(), getInboxStats()]);

  return (
    <AdminShell counts={{ news: news.total, inbox: inbox.messages }}>
      {children}
    </AdminShell>
  );
}
