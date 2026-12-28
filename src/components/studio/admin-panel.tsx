import { ShieldAlert } from "lucide-react";
import { EmptyState } from "./app-shell";
import { VideoModelControls } from "./video-controls";
import { useStudio } from "./store";
import { isAdmin } from "@/lib/studio";
import { useI18n } from "@/lib/i18n";

// Maintenance controls, shown to the admin account only.
export function AdminPanel() {
  const { t } = useI18n();
  const { user } = useStudio();
  if (!isAdmin(user?.email)) return <EmptyState icon={ShieldAlert} title={t("admin_only_title")} text={t("admin_only_text")} />;
  return <VideoModelControls />;
}
