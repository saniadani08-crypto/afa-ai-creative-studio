import { SlidersHorizontal } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useStudio } from "./store";
import { VIDEO_MODELS, videoModelLabel } from "@/lib/studio";
import { useI18n } from "@/lib/i18n";
import { ToolMaintenanceControls } from "./tool-controls";

export function VideoModelControls() {
  const { videoControls, setModelEnabled, setResolutionEnabled, setDurationEnabled } = useStudio();
  const { t, n, lang } = useI18n();
  return (
    <section aria-labelledby="video-owner-controls" className="mb-8">
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-silver" />
          <h2 id="video-owner-controls" className="text-lg font-semibold">{t("owner_controls")}</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{t("owner_controls_sub")}</p>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ToolMaintenanceControls />
        {VIDEO_MODELS.map((model) => {
          const control = videoControls[model.id];
          if (!control) return null;
          return (
            <article key={model.id} className="relative isolate overflow-hidden rounded-2xl border border-border bg-card p-5">
              {model.server && model.cover && <>
                <img src={model.cover} alt="" loading="lazy" className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover opacity-20" />
                <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-card/50 to-card" />
              </>}
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-medium">{videoModelLabel(model, lang)}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{model.description[lang]}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={`text-xs ${control.enabled ? "text-muted-foreground" : "text-destructive"}`}>
                    {control.enabled ? t("control_on") : t("maintenance")}
                  </span>
                  <Switch
                    checked={control.enabled}
                    onCheckedChange={(enabled) => setModelEnabled(model.id, enabled)}
                    aria-label={t("toggle_model", { name: videoModelLabel(model, lang) })}
                  />
                </div>
              </div>
              <div className="mt-5 flex flex-col gap-3">
                {model.resolutions.map((resolution) => {
                  const resolutionEnabled = control.resolutions[resolution] !== false;
                  return (
                    <div key={resolution} role="group" aria-label={`${t("resolution")} ${resolution}`} className="rounded-xl border border-border p-3">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <p className="text-xs text-muted-foreground">{t("resolution")}</p>
                        <button
                          type="button"
                          aria-pressed={resolutionEnabled}
                          title={resolutionEnabled ? undefined : t("option_off")}
                          onClick={() => setResolutionEnabled(model.id, resolution, !resolutionEnabled)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm ${resolutionEnabled ? "border-foreground/60" : "border-border text-muted-foreground"}`}
                        >
                          {!resolutionEnabled && <span className="h-1.5 w-1.5 rounded-full bg-destructive" aria-hidden="true" />}
                          {resolution}
                        </button>
                      </div>
                      <p className="mb-2 text-xs text-muted-foreground">{t("duration")}</p>
                      <div className="flex flex-wrap gap-2">
                        {model.durations.map((duration) => {
                          const enabled = control.durations[resolution]?.[duration] === true;
                          return (
                            <button
                              key={duration}
                              type="button"
                              aria-pressed={enabled}
                              title={enabled ? undefined : t("option_off")}
                              onClick={() => setDurationEnabled(model.id, resolution, duration, !enabled)}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm ${enabled ? "border-foreground/60" : "border-border text-muted-foreground"}`}
                            >
                              {!enabled && <span className="h-1.5 w-1.5 rounded-full bg-destructive" aria-hidden="true" />}
                              {t("seconds", { n: n(duration) })}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
