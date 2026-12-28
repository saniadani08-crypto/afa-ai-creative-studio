import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { PageHeader, FilterChips, AvailableToggle } from "@/components/studio/app-shell";
import { PromptBox, References, probeVideo } from "@/components/studio/generator";
import { Button } from "@/components/ui/button";
import { MOTION_CONTROL, motionCost, motionFamily, visibleMotionModels, pickSingle, videoLengthOk, videoModelLabel, type UserAsset } from "@/lib/studio";
import { useI18n } from "@/lib/i18n";
import { useStudio } from "@/components/studio/store";
import { MaintenanceNotice } from "@/components/studio/tool-controls";

export const Route = createFileRoute("/motion")({
  head: () => ({ meta: [{ title: "Motion Control — AFA Tech" }, { name: "description", content: "Buat karakter di foto referensi mengikuti gerakan karakter di video referensi." }, { property: "og:title", content: "Motion Control — AFA Tech" }, { property: "og:description", content: "Foto referensi mengikuti gerakan video referensi." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Motion,
});

function Motion() {
  const { t, n, lang } = useI18n();
  const { motionEnabled, motionModels } = useStudio();
  const [prompt, setPrompt] = useState("");
  const [video, setVideo] = useState<UserAsset | null>(null);
  const [image, setImage] = useState<UserAsset | null>(null);
  const [modelId, setModelId] = useState<string>(MOTION_CONTROL.models[0]!.id);
  const [family, setFamily] = useState("all");
  const [availableOnly, setAvailableOnly] = useState(false);
  const shown = visibleMotionModels(family, availableOnly, motionEnabled, motionModels);
  const activeModel = shown.find((m) => m.id === modelId && motionModels[m.id] === true) ?? shown.find((m) => motionModels[m.id] === true);
  const activeModelId = activeModel?.id ?? null;
  const maintenance = !motionEnabled || !MOTION_CONTROL.models.some((m) => motionModels[m.id] === true);
  const unavailable = maintenance || activeModelId === null;
  const filterModels = (id: string) => {
    setFamily(id);
    const members = motionFamily(id);
    if (!members.some((m) => m.id === modelId)) setModelId((members.find((m) => motionModels[m.id] === true) ?? members[0]!).id);
  };

  // One reference video only: a newly added one replaces the current one.
  const onVideo = async (list: UserAsset[]) => {
    const next = pickSingle(list, video?.id);
    if (next === undefined) return;
    if (next === null) { setVideo(null); return; }
    try {
      const info = await probeVideo(next.url);
      if (!videoLengthOk(info.duration, MOTION_CONTROL.maxVideoSeconds)) { toast.error(t("gj_video_long", { name: next.name, n: MOTION_CONTROL.maxVideoSeconds })); return; }
      setVideo(next);
    } catch {
      toast.error(t("gj_video_unreadable", { name: next.name }));
    }
  };
  // One reference photo only, replaced the same way.
  const onImage = (list: UserAsset[]) => {
    const next = pickSingle(list, image?.id);
    if (next !== undefined) setImage(next);
  };

  return (
    <div>
      <PageHeader title={t("nav_motion")} subtitle={t("motion_sub")} />
      {maintenance && <MaintenanceNotice />}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-4">
          <div>
            <p className="mb-2 text-xs text-muted-foreground">{t("model")}</p>
            <div className="mb-3">
              <FilterChips value={family} onChange={filterModels} lead={<AvailableToggle pressed={availableOnly} onChange={setAvailableOnly} />} options={[{ value: "all", label: t("all") }, ...MOTION_CONTROL.models.filter((m) => !m.server).map((m) => ({ value: m.id, label: m.name }))]} />
            </div>
            {shown.length === 0 && <p role="status" className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">{t("no_available")}</p>}
            <div className="grid auto-rows-fr gap-3 sm:grid-cols-2">
              {shown.map((m) => (
                <button key={m.id} data-testid={`mc-model-${m.id}`} disabled={!motionEnabled || motionModels[m.id] !== true} aria-pressed={!maintenance && m.id === activeModelId} onClick={() => setModelId(m.id)}
                  className={`relative min-w-0 overflow-hidden rounded-xl border p-3 text-start transition-all duration-200 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${!maintenance && m.id === activeModelId ? "border-primary bg-primary/10 ring-2 ring-primary ring-inset shadow-md shadow-primary/10" : "border-border hover:border-silver"}`}>
                  {!maintenance && m.id === activeModelId && (
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 animate-model-sheen" />
                  )}
                  <div className="relative">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                    <span className="min-w-0 text-sm font-medium">{videoModelLabel(m, lang)}</span>
                    {!maintenance && m.id === activeModelId && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground shadow-sm">
                        <Check className="h-3 w-3" aria-hidden="true" />{t("model_selected")}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{m.description[lang]}</p>
                  {(!motionEnabled || motionModels[m.id] !== true) && <p className="mt-2 flex items-center gap-1.5 text-xs text-destructive"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-destructive" />{t("maintenance")}</p>}
                  </div>
                </button>
              ))}
            </div>
          </div>
          <References title={t("gj_video")} hint={t("gj_video_hint", { n: MOTION_CONTROL.maxVideoSeconds })} refs={video ? [video] : []} setRefs={onVideo} accept={["video"]} videoImportMaxSeconds={MOTION_CONTROL.maxVideoSeconds} />
          <References title={t("mc_image")} hint={t("mc_image_hint")} refs={image ? [image] : []} setRefs={onImage} accept={["image"]} previewable />
          <PromptBox prompt={prompt} setPrompt={setPrompt} max={MOTION_CONTROL.maxPromptChars} />
        </div>
        <aside className="flex h-fit flex-col gap-5 rounded-2xl border border-border bg-card p-5">
          <div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">{t("est_cost")}</span><span data-testid="mc-cost">{t("n_credits", { n: n(unavailable ? 0 : motionCost(activeModelId!)) })}</span></div>
            <p className="mt-1 text-xs text-muted-foreground">{t("mc_flat")}</p>
          </div>
          <Button size="lg" disabled={unavailable || !video || !image || prompt.length > MOTION_CONTROL.maxPromptChars} onClick={() => toast.info(t("not_connected", { name: activeModel ? videoModelLabel(activeModel, lang) : MOTION_CONTROL.name }))}>{unavailable ? t("maintenance") : t("generate")}</Button>
        </aside>
      </div>
    </div>
  );
}
