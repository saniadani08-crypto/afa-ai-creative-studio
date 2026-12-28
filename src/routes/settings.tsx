import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/studio/app-shell";
import { VideoModelControls } from "@/components/studio/video-controls";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — AFA Tech" }, { name: "description", content: "Atur status maintenance model video serta pilihan resolusi dan durasi untuk pengguna." }, { property: "og:title", content: "Settings — AFA Tech" }, { property: "og:description", content: "Kendali model video dan pengaturan akun AFA Tech." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { t } = useI18n();
  return (
    <div>
      <PageHeader title={t("nav_settings")} />
      <VideoModelControls />
      <EmptyState icon={Settings} title={t("settings_title")} text={t("settings_text")} />
    </div>
  );
}
