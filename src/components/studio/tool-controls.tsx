import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/lib/i18n";
import { GENJUTSU, MOTION_CONTROL, videoModelLabel } from "@/lib/studio";
import { useStudio } from "./store";

export function MaintenanceNotice() {
  const { t } = useI18n();
  return <p role="status" className="mb-5 flex items-center gap-2 rounded-xl border border-destructive/40 bg-card p-4 text-sm text-destructive"><span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-destructive" />{t("maintenance")}</p>;
}

function Control({ name, enabled, onChange }: { name: string; enabled: boolean; onChange: (enabled: boolean) => void }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-4">
      <span className="min-w-0 text-sm font-medium">{name}</span>
      <div className="flex shrink-0 items-center gap-2">
        <span className={`text-xs ${enabled ? "text-muted-foreground" : "text-destructive"}`}>{enabled ? t("control_on") : t("maintenance")}</span>
        <Switch aria-label={t("toggle_model", { name })} checked={enabled} onCheckedChange={onChange} />
      </div>
    </div>
  );
}

export function ToolMaintenanceControls() {
  const { t, lang } = useI18n();
  const { genjutsuEnabled, genjutsuServers, motionEnabled, motionModels, setGenjutsuEnabled, setGenjutsuServerEnabled, setMotionEnabled, setMotionModelEnabled } = useStudio();
  return (
    <>
        <div className="h-fit space-y-3 rounded-2xl border border-border bg-card p-4">
          <Control name={t("nav_genjutsu")} enabled={genjutsuEnabled} onChange={setGenjutsuEnabled} />
          <p className="text-xs text-muted-foreground">{t("server")}</p>
          {GENJUTSU.servers.map((server) => <Control key={server} name={`${GENJUTSU.name} · ${t("server_number", { n: server })}`} enabled={genjutsuServers[server] === true} onChange={(enabled) => setGenjutsuServerEnabled(server, enabled)} />)}
        </div>
        <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <Control name={t("nav_motion")} enabled={motionEnabled} onChange={setMotionEnabled} />
          <p className="text-xs text-muted-foreground">{t("model")}</p>
          {MOTION_CONTROL.models.map((model) => <Control key={model.id} name={videoModelLabel(model, lang)} enabled={motionModels[model.id] === true} onChange={(enabled) => setMotionModelEnabled(model.id, enabled)} />)}
        </div>
    </>
  );
}