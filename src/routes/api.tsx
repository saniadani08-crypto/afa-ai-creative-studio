import { createFileRoute } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/studio/app-shell";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/api")({
  head: () => ({ meta: [
    { title: "API — AFA Tech" },
    { name: "description", content: "Dokumentasi dan panduan koneksi API key AFA Tech. Panduan segera hadir." },
    { property: "og:title", content: "API — AFA Tech" },
    { property: "og:description", content: "Dokumentasi dan panduan koneksi API key AFA Tech." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ApiPage,
});

function ApiPage() {
  const { t } = useI18n();
  return <div>
    <PageHeader title={t("nav_api")} subtitle={t("api_subtitle")} />
    <EmptyState icon={KeyRound} title={t("api_pending_title")} text={t("api_pending_text")} />
  </div>;
}