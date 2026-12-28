import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { PageHeader, FilterChips, AvailableToggle } from "@/components/studio/app-shell";
import { ModelGlyph } from "@/components/studio/model-glyph";
import { PromptBox, References, Choice, probeVideo, probeAudioDuration } from "@/components/studio/generator";
import { Button } from "@/components/ui/button";
import { useStudio } from "@/components/studio/store";
import { VIDEO_MODELS, videoModelLabel, videoCost, videoDurationEnabled, visibleVideoModels, checkRefs, checkModeRefs, REF_VIDEO_MAX_BYTES, REF_AUDIO_MAX_BYTES, type UserAsset, type VideoModeId } from "@/lib/studio";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/video")({
  validateSearch: z.object({ prompt: z.string().optional(), model: z.string().optional() }),
  head: () => ({ meta: [{ title: "Video Generator — AFA Tech" }, { name: "description", content: "Buat video AI dengan Seedance, HappyWan, Wan 3.0, Gemini Omni 1.2 Flash, dan Muse 2." }, { property: "og:title", content: "Video Generator — AFA Tech" }, { property: "og:description", content: "Buat video AI dengan pilihan model, resolusi, dan durasi." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: VideoGenerator,
});

function VideoGenerator() {
  const search = Route.useSearch();
  const { t, n, lang } = useI18n();
  const { videoControls } = useStudio();
  const requested = VIDEO_MODELS.find((m) => m.id === search.model);
  const initial = requested ?? VIDEO_MODELS.find((m) => videoControls[m.id]?.enabled) ?? VIDEO_MODELS[0]!;
  const [modelId, setModelId] = useState(initial.id);
  const selected = VIDEO_MODELS.find((m) => m.id === modelId);
  const model = selected ?? initial;
  const control = videoControls[model.id]!;
  const [prompt, setPrompt] = useState(search.prompt ?? "");
  const [refs, setRefs] = useState<UserAsset[]>([]);
  const [ratioChoice, setRatioChoice] = useState(initial.aspectRatios[0]!);
  const [resChoice, setResChoice] = useState(initial.resolutions[0]!);
  const [durChoice, setDurChoice] = useState(initial.durations[0]!);
  const [modeChoice, setModeChoice] = useState<VideoModeId | null>(initial.modes?.[0]?.id ?? null);
  const ratio = model.aspectRatios.includes(ratioChoice) ? ratioChoice : model.aspectRatios[0]!;
  const res = model.resolutions.find((r) => r === resChoice && control.resolutions[r] !== false)
    ?? model.resolutions.find((r) => control.resolutions[r] !== false)
    ?? null;
  const dur = model.durations.find((d) => d === durChoice && videoDurationEnabled(control, res, d))
    ?? model.durations.find((d) => videoDurationEnabled(control, res, d))
    ?? null;
  const mode = model.modes?.find((m) => m.id === modeChoice) ?? model.modes?.[0];
  const refLimits = mode ? mode.refLimits : model.refLimits;
  const refVersion = useRef(0);
  const [seconds, setSeconds] = useState<Record<string, number>>({});
  const [checkingRefs, setCheckingRefs] = useState(false);
  const pick = (id: string) => {
    const m = VIDEO_MODELS.find((x) => x.id === id)!;
    const nextMode = m.modes?.[0];
    refVersion.current++;
    setCheckingRefs(false);
    setModelId(id);
    setModeChoice(nextMode?.id ?? null);
    if (m.modes) {
      setRefs(nextMode?.refLimits ? refs.filter((ref) => ref.kind === "image").slice(0, nextMode.refLimits.maxImages) : []);
      setSeconds({});
    }
    setRatioChoice(m.aspectRatios[0]!);
    const nextControl = videoControls[id]!;
    const nextRes = m.resolutions.find((r) => nextControl.resolutions[r] !== false) ?? m.resolutions[0]!;
    setResChoice(nextRes);
    setDurChoice(m.durations.find((d) => videoDurationEnabled(nextControl, nextRes, d)) ?? m.durations[0]!);
  };
  const [family, setFamily] = useState("all");
  const [availableOnly, setAvailableOnly] = useState(false);
  const shown = visibleVideoModels(family, availableOnly, videoControls);
  // Keep the settings panel on a card that is still visible.
  const keepVisible = (members: typeof shown) => {
    if (members.length === 0 || members.some((m) => m.id === model.id)) return;
    pick((members.find((m) => videoControls[m.id]?.enabled !== false) ?? members[0]!).id);
  };
  const filterModels = (id: string) => {
    setFamily(id);
    keepVisible(visibleVideoModels(id, availableOnly, videoControls));
  };
  const filterAvailable = (only: boolean) => {
    setAvailableOnly(only);
    keepVisible(visibleVideoModels(family, only, videoControls));
  };
  const chooseMode = (id: VideoModeId) => {
    const nextMode = model.modes?.find((m) => m.id === id);
    if (!nextMode) return;
    refVersion.current++;
    setCheckingRefs(false);
    setModeChoice(id);
    setRefs(nextMode.refLimits ? refs.filter((ref) => ref.kind === "image").slice(0, nextMode.refLimits.maxImages) : []);
    setSeconds({});
  };
  const refIssue = mode
    ? checkModeRefs(mode, refs, seconds, dur)
    : refLimits ? checkRefs(refLimits, refs, seconds, dur) : null;
  const updateRefs = async (next: UserAsset[]) => {
    const version = ++refVersion.current;
    setCheckingRefs(false);
    if (next.length > refs.length && refLimits) {
      const issue = checkRefs(refLimits, next, null, null);
      if (issue) { toast.error(t(issue.key, { n: n(issue.n) })); return; }
    }
    setCheckingRefs(true);
    const known = { ...seconds };
    for (const r of next) {
      if (r.kind === "image" || known[r.id] !== undefined) continue;
      try { known[r.id] = r.kind === "audio" ? await probeAudioDuration(r.url) : (await probeVideo(r.url)).duration; }
      catch { known[r.id] = Number.NaN; }
    }
    if (version !== refVersion.current) return;
    setCheckingRefs(false);
    setSeconds(known);
    if (next.length > refs.length && refLimits) {
      const issue = checkRefs(refLimits, next, known, null);
      if (issue) { toast.error(t(issue.key, { n: n(issue.n) })); return; }
    }
    setRefs(next);
  };
  const referenceTitle = mode?.id === "frame-to-video" ? t("frame_start_image") : mode?.id === "reference-to-video" ? t("reference_images") : undefined;
  const referenceHint = mode?.id === "frame-to-video" ? t("frame_start_hint") : mode?.id === "reference-to-video" ? t("reference_images_hint", { n: n(mode.refLimits?.maxImages ?? 0) }) : undefined;
  const cost = dur === null ? 0 : videoCost(model, dur, res);
  return (
    <div>
      <PageHeader title={t("nav_video")} subtitle={t("video_sub")} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-4">
          <FilterChips value={family} onChange={filterModels} lead={<AvailableToggle pressed={availableOnly} onChange={filterAvailable} />} options={[{ value: "all", label: t("all") }, ...VIDEO_MODELS.filter((m) => !m.server).map((m) => ({ value: m.id, label: m.name }))]} />
          {shown.length === 0 && <p role="status" className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">{t("no_available")}</p>}
          <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {shown.map((m) => {
              const enabled = videoControls[m.id]?.enabled !== false;
              const isSelected = m.id === model.id && enabled;
              return (
                <button
                  key={m.id}
                  disabled={!enabled}
                  aria-label={videoModelLabel(m, lang)}
                  aria-pressed={isSelected}
                  onClick={() => pick(m.id)}
                  className={`relative min-w-0 overflow-hidden rounded-2xl border bg-card p-4 text-start transition-all duration-200 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${isSelected ? "border-primary ring-2 ring-primary ring-inset shadow-md shadow-primary/10" : "border-border hover:border-silver"}`}
                >
                  {m.cover && (
                    <>
                      <img src={m.cover} alt="" loading="lazy" style={{ objectPosition: m.videoCoverPosition ?? "85% 50%" }} className="absolute inset-0 h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-linear-to-t from-card via-card/75 to-card/25" />
                    </>
                  )}
                  {isSelected && <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-primary/10" />}
                  {isSelected && <div aria-hidden="true" className="pointer-events-none absolute inset-0 animate-model-sheen" />}
                  <div className="relative h-full">
                    <div className="flex min-w-0 items-start justify-between gap-2">
                      <ModelGlyph glyph={m.glyph} icon={m.icon} className="h-10 w-10 shrink-0" />
                      {isSelected && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground shadow-sm">
                          <Check className="h-3 w-3" aria-hidden="true" />{t("model_selected")}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 font-medium">{videoModelLabel(m, lang)}</p>
                    <p className={`text-xs ${m.cover ? "text-foreground" : "text-muted-foreground"}`}>{m.description[lang]}</p>
                    {!enabled && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-destructive">
                        <span className="h-1.5 w-1.5 rounded-full bg-destructive" aria-hidden="true" />
                        {t("maintenance")}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          {(!model.modes || mode?.refLimits) && (
            <References
              key={`${model.id}-${mode?.id ?? "default"}`}
              refs={refs}
              setRefs={updateRefs}
              accept={mode ? ["image"] : ["image", "video", "audio"]}
              {...(referenceTitle ? { title: referenceTitle } : {})}
              {...(referenceHint ? { hint: referenceHint } : {})}
              {...(mode?.refLimits ? { max: mode.refLimits.maxImages } : {})}
              previewable
              numbered
              countLimits={refLimits ? { image: refLimits.maxImages, ...(refLimits.maxVideos !== undefined ? { video: refLimits.maxVideos } : {}), ...(refLimits.maxAudios !== undefined ? { audio: refLimits.maxAudios } : {}) } : {}}
              maxBytes={refLimits ? { video: REF_VIDEO_MAX_BYTES, audio: REF_AUDIO_MAX_BYTES } : {}}
            />
          )}
          <PromptBox prompt={prompt} setPrompt={setPrompt} max={model.maxPromptChars} />
        </div>
        <aside className="flex h-fit flex-col gap-5 rounded-2xl border border-border bg-card p-5">
          {model.modes && mode && (
            <Choice
              label={t("generation_mode")}
              value={mode.id}
              options={model.modes.map((m) => m.id)}
              onChange={chooseMode}
              fmt={(id) => t(model.modes?.find((m) => m.id === id)?.labelKey ?? "mode_text_video")}
            />
          )}
          <Choice label={t("ratio")} value={ratio} options={model.aspectRatios} onChange={setRatioChoice} />
          <Choice label={t("resolution")} value={res} options={model.resolutions} onChange={setResChoice} disabled={model.resolutions.filter((r) => control.resolutions[r] === false)} />
          <Choice label={t("duration")} value={dur} options={model.durations} onChange={setDurChoice} disabled={model.durations.filter((d) => !videoDurationEnabled(control, res, d))} fmt={(d) => t("seconds", { n: n(d) })} />
          <div className="flex justify-between border-t border-border pt-4 text-sm"><span className="text-muted-foreground">{t("est_cost")}</span><span>{t("n_credits", { n: n(cost) })}</span></div>
          {refIssue && <p role="alert" className="text-xs text-destructive">{t(refIssue.key, { n: n(refIssue.n) })}</p>}
          <Button size="lg" disabled={checkingRefs || refIssue !== null || !control.enabled || res === null || dur === null || !prompt.trim() || prompt.length > model.maxPromptChars} onClick={() => toast.info(t("not_connected", { name: videoModelLabel(model, lang) }))}>{t("generate")}</Button>
        </aside>
      </div>
    </div>
  );
}
