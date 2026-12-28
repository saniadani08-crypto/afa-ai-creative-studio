import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/studio/app-shell";
import { AdminPanel } from "@/components/studio/admin-panel";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Panel admin — AFA Tech" }, { name: "description", content: "Panel khusus admin AFA Tech untuk mengatur maintenance model dan alat." }, { name: "robots", content: "noindex" }, { property: "og:title", content: "Panel admin — AFA Tech" }, { property: "og:description", content: "Panel khusus admin AFA Tech." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { t } = useI18n();
  return (
    <div>
      <PageHeader title={t("admin_panel")} subtitle={t("admin_panel_text")} />
      <AdminPanel />
    </div>
  );
}
