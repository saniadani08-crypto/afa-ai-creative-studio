import { createFileRoute } from "@tanstack/react-router";
import { FolderKanban } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/studio/app-shell";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/projects")({
  head: () => ({ meta: [{ title: "Projects — AFA Tech" }, { name: "description", content: "Kelompokkan hasil dan aset ke dalam proyek." }, { property: "og:title", content: "Projects — AFA Tech" }, { property: "og:description", content: "Kelompokkan hasil dan aset ke dalam proyek." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Projects,
});

function Projects() {
  const { t } = useI18n();
  return (
    <div>
      <PageHeader title={t("nav_projects")} />
      <EmptyState icon={FolderKanban} title={t("no_projects")} text={t("no_projects_text")} />
    </div>
  );
}
