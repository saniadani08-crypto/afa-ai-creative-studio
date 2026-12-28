import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/studio/app-shell";
import { PromptBox, References, Choice, probeVideo } from "@/components/studio/generator";
import { Button } from "@/components/ui/button";
import { GENJUTSU, genjutsuCost, genjutsuVideoOk, pickGenjutsuServer, ratioLabel, type UserAsset } from "@/lib/studio";
import { useI18n } from "@/lib/i18n";
import { useStudio } from "@/components/studio/store";
import { MaintenanceNotice } from "@/components/studio/tool-controls";

export const Route = createFileRoute("/genjutsu")({
  head: () => ({ meta: [{ title: "Genjutsu — AFA Tech" }, { name: "description", content: "Ganti karakter di dalam video referensi dengan karakter pilihanmu." }, { property: "og:title", content: "Genjutsu — AFA Tech" }, { property: "og:description", content: "Ganti karakter di video referensi." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Genjutsu,
});

type RefVideo = { asset: UserAsset; duration: number; width: number; height: number };

function Genjutsu() {
  const { t, n, locale } = useI18n();
  const { genjutsuEnabled, genjutsuServers } = useStudio();
  const [chosenServer, setChosenServer] = useState<number>(GENJUTSU.servers[0]);
  const server = pickGenjutsuServer(chosenServer, genjutsuEnabled, genjutsuServers);
  const serverName = server === null ? GENJUTSU.name : `${GENJUTSU.name} · ${t("server_number", { n: server })}`;
  const [prompt, setPrompt] = useState("");
  const [video, setVideo] = useState<RefVideo | null>(null);
  const [images, setImages] = useState<UserAsset[]>([]);
  const [res, setRes] = useState<string>(GENJUTSU.resolutions[0].id);

  // Only one reference video: a newly added one replaces the current one.
  const onVideo = async (list: UserAsset[]) => {
    const next = [...list].reverse().find((a) => a.id !== video?.asset.id);
    if (!next) { if (list.length === 0) setVideo(null); return; }
    try {
      const info = await probeVideo(next.url);
      if (!genjutsuVideoOk(info.duration)) { toast.error(t("gj_video_long", { name: next.name, n: GENJUTSU.maxVideoSeconds })); return; }
      setVideo({ asset: next, ...info });
    } catch {
      toast.error(t("gj_video_unreadable", { name: next.name }));
    }
  };

  const cost = genjutsuCost(res);
  const ratio = video ? ratioLabel(video.width, video.height) : null;
  return (
    <div>
      <PageHeader title={t("nav_genjutsu")} subtitle={t("genjutsu_sub")} />
      {server === null && <MaintenanceNotice />}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-4">
          <div>
            <p className="mb-2 text-xs text-muted-foreground">{t("server")}</p>
            <div className="grid auto-rows-fr gap-3 sm:grid-cols-3">
              {GENJUTSU.servers.map((s) => {
                const on = genjutsuEnabled && genjutsuServers[s] === true;
                const selected = s === server;
                return (
                  <button key={s} type="button" data-testid={`gj-server-${s}`} disabled={!on} aria-pressed={selected} onClick={() => setChosenServer(s)}
                    className={`relative min-w-0 overflow-hidden rounded-xl border p-3 text-start transition-all duration-200 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${selected ? "border-primary bg-primary/10 ring-2 ring-primary ring-inset shadow-md shadow-primary/10" : "border-border hover:border-silver"}`}>
                    {selected && <div aria-hidden="true" className="pointer-events-none absolute inset-0 animate-model-sheen" />}
                    <div className="relative flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium">{t("server_number", { n: s })}</span>
                      {selected && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground shadow-sm">
                          <Check className="h-3 w-3" aria-hidden="true" />{t("model_selected")}
                        </span>
                      )}
                    </div>
                    {!on && <p className="relative mt-2 flex items-center gap-1.5 text-xs text-destructive"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-destructive" />{t("maintenance")}</p>}
                  </button>
                );
              })}
            </div>
          </div>
          <References title={t("gj_video")} hint={t("gj_video_hint", { n: GENJUTSU.maxVideoSeconds })} refs={video ? [video.asset] : []} setRefs={onVideo} accept={["video"]} videoImportMaxSeconds={GENJUTSU.maxVideoSeconds} />
          <References title={`${t("gj_images")} (${n(images.length)}/${n(GENJUTSU.maxImages)})`} hint={t("gj_images_hint", { n: GENJUTSU.maxImages })} refs={images} setRefs={setImages} accept={["image"]} max={GENJUTSU.maxImages} previewable />
          <PromptBox prompt={prompt} setPrompt={setPrompt} max={GENJUTSU.maxPromptChars} />
        </div>
        <aside className="flex h-fit flex-col gap-5 rounded-2xl border border-border bg-card p-5">
          <Choice label={t("resolution")} value={res} options={GENJUTSU.resolutions.map((r) => r.id as string)} onChange={setRes} />
          <div data-testid="gj-ratio">
            <p className="mb-2 text-xs text-muted-foreground">{t("ratio")}</p>
            <p className="text-sm">{video ? <span dir="ltr">{ratio ? `${ratio} · ` : ""}{video.width}×{video.height}</span> : <span className="text-muted-foreground">{t("gj_follows")}</span>}</p>
          </div>
          <div data-testid="gj-duration">
            <p className="mb-2 text-xs text-muted-foreground">{t("duration")}</p>
            <p className="text-sm">{video ? t("seconds", { n: video.duration.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }) : <span className="text-muted-foreground">{t("gj_follows")}</span>}</p>
          </div>
          <div className="flex justify-between border-t border-border pt-4 text-sm"><span className="text-muted-foreground">{t("est_cost")}</span><span data-testid="gj-cost">{t("n_credits", { n: n(cost) })}</span></div>
          <Button size="lg" disabled={server === null || !video || images.length === 0 || prompt.length > GENJUTSU.maxPromptChars} onClick={() => toast.info(t("not_connected", { name: serverName }))}>{server === null ? t("maintenance") : t("generate")}</Button>
        </aside>
      </div>
    </div>
  );
}
