import { useRef, useState } from "react";
import { Copy, Eraser, Upload, FolderOpen, X, Music2, Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useStudio } from "./store";
import { kindFromMime, roomFor, type UserAsset } from "@/lib/studio";
import { useI18n } from "@/lib/i18n";
import { VideoLinkImport } from "./video-link-import";
import { ReferenceCards } from "./reference-cards";
import { sortReferences } from "@/lib/reference-labels";

const MAX_BYTES = 50 * 1024 * 1024;

// Reads length and size from the file itself, in the browser, before it is accepted.
export function probeVideo(url: string): Promise<{ duration: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    const cleanup = () => { clearTimeout(timeout); v.onloadedmetadata = null; v.onerror = null; v.removeAttribute("src"); v.load(); };
    const timeout = setTimeout(() => { cleanup(); reject(new Error("unreadable")); }, 15000);
    v.onloadedmetadata = () => { const info = { duration: v.duration, width: v.videoWidth, height: v.videoHeight }; cleanup(); resolve(info); };
    v.onerror = () => { cleanup(); reject(new Error("unreadable")); };
    v.src = url;
  });
}

export function probeAudioDuration(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = document.createElement("audio");
    audio.preload = "metadata";
    const cleanup = () => { clearTimeout(timeout); audio.onloadedmetadata = null; audio.onerror = null; audio.removeAttribute("src"); audio.load(); };
    const timeout = setTimeout(() => { cleanup(); reject(new Error("unreadable")); }, 15000);
    audio.onloadedmetadata = () => { const duration = audio.duration; cleanup(); resolve(duration); };
    audio.onerror = () => { cleanup(); reject(new Error("unreadable")); };
    audio.src = url;
  });
}

export function PromptBox({ prompt, setPrompt, max = 2000 }: { prompt: string; setPrompt: (s: string) => void; max?: number }) {
  const { t, n } = useI18n();
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={max} rows={6} placeholder={t("prompt_ph")} className="resize-none border-0 bg-transparent p-0 focus-visible:ring-0" />
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span dir="ltr">{n(prompt.length)}/{n(max)}</span>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => navigator.clipboard.writeText(prompt).then(() => toast.success(t("prompt_copied")))}><Copy /> {t("copy")}</Button>
          <Button variant="ghost" size="sm" onClick={() => setPrompt("")}><Eraser /> {t("clear")}</Button>
        </div>
      </div>
    </div>
  );
}

export function References({ refs, setRefs, accept, title, hint, max, videoImportMaxSeconds, previewable = false, numbered = false, maxBytes = {}, countLimits }: { refs: UserAsset[]; setRefs: (r: UserAsset[]) => void | Promise<void>; accept: UserAsset["kind"][]; title?: string; hint?: string; max?: number; videoImportMaxSeconds?: number; previewable?: boolean; numbered?: boolean; maxBytes?: Partial<Record<UserAsset["kind"], number>>; countLimits?: Partial<Record<UserAsset["kind"], number>> }) {
  const { assets, addAssets } = useStudio();
  const { t, n } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [assetFilter, setAssetFilter] = useState<"all" | UserAsset["kind"]>("all");
  const add = (list: UserAsset[]) => {
    const room = max === undefined ? list.length : roomFor(refs.length, list.length, max);
    if (max !== undefined && room < list.length) toast.error(t("max_refs", { n: max }));
    if (room > 0) { const next = [...refs, ...list.slice(0, room)]; void setRefs(numbered ? sortReferences(next) : next); }
  };
  const toAssets = (files: FileList | null) => {
    const out: UserAsset[] = [];
    for (const f of Array.from(files ?? [])) {
      const kind = kindFromMime(f.type);
      if (!kind || !accept.includes(kind)) { toast.error(t("unsupported", { name: f.name })); continue; }
      const limit = maxBytes[kind] ?? MAX_BYTES;
      if (f.size > limit) { toast.error(limit === MAX_BYTES ? t("too_big", { name: f.name }) : t("too_big_mb", { name: f.name, n: Math.round(limit / 1048576) })); continue; }
      out.push({ id: crypto.randomUUID(), kind, name: f.name, url: URL.createObjectURL(f), size: f.size, createdAt: Date.now() });
    }
    if (out.length) { addAssets(out); add(out); }
  };
  const usable = assets.filter((a) => accept.includes(a.kind));
  const filtered = usable.filter((a) => assetFilter === "all" || a.kind === assetFilter);
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-3 flex items-baseline justify-between gap-3"><p className="text-sm font-medium">{title ?? t("references")}</p>{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</div>
      {countLimits !== undefined && <div aria-live="polite" className="mb-3 flex flex-wrap gap-2">
        {accept.map((kind) => {
          const count = refs.filter((ref) => ref.kind === kind).length;
          const limit = countLimits[kind];
          return <span key={kind} className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1 text-xs text-muted-foreground">
            {t(kind)} <span dir="ltr" className="tabular-nums">{n(count)}{limit !== undefined && `/${n(limit)}`}</span>
          </span>;
        })}
      </div>}
      <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); toAssets(e.dataTransfer.files); }}
        className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
        <Upload className="h-5 w-5" /> {t("drop_or")}
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => input.current?.click()}>{t("choose_file")}</Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button variant="secondary" size="sm"><FolderOpen /> {t("pick_assets")}</Button></DialogTrigger>
            <DialogContent aria-describedby={undefined} className="flex max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden rounded-xl p-4 sm:p-6">
              <DialogTitle>{t("pick_assets")}</DialogTitle>
              <div className="flex shrink-0 flex-wrap gap-2">
                {(["all", "image", "video", "audio"] as const).map((kind) => <Button key={kind} size="sm" variant={assetFilter === kind ? "default" : "secondary"} aria-pressed={assetFilter === kind} onClick={() => setAssetFilter(kind)}>{t(kind)}</Button>)}
              </div>
              {filtered.length === 0 ? <p className="text-sm text-muted-foreground">{t("no_match_assets")}</p> : (
                <div className="grid min-h-0 auto-rows-max grid-cols-2 content-start gap-3 overflow-y-auto sm:grid-cols-3">
                  {filtered.map((a) => (
                    <button key={a.id} aria-label={a.name} aria-pressed={picked.includes(a.id)} onClick={() => setPicked((p) => (p.includes(a.id) ? p.filter((x) => x !== a.id) : [...p, a.id]))}
                      className={`min-w-0 overflow-hidden rounded-lg border-2 ${picked.includes(a.id) ? "border-foreground" : "border-border"}`}>
                      <span className="relative block aspect-square w-full overflow-hidden bg-secondary">
                        {a.kind === "video" ? <><video src={a.url} preload="none" className="absolute inset-0 h-full w-full object-cover" /><Play className="absolute start-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2" /></> : a.kind === "audio" ? <Music2 className="absolute start-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2" /> : <img src={a.url} alt={a.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
                      </span>
                      <span className="block truncate px-2 py-1.5 text-xs">{a.name}</span>
                    </button>
                  ))}
                </div>
              )}
              <Button className="shrink-0" disabled={!picked.length} onClick={() => { add(usable.filter((a) => picked.includes(a.id) && !refs.some((r) => r.id === a.id))); setPicked([]); setOpen(false); }}>{picked.length ? t("use_n_assets", { n: picked.length }) : t("use_assets")}</Button>
            </DialogContent>
          </Dialog>
        </div>
        <input ref={input} type="file" multiple hidden accept={accept.map((k) => `${k}/*`).join(",")} onChange={(e) => { toAssets(e.target.files); e.target.value = ""; }} />
      </div>
      {videoImportMaxSeconds !== undefined && <VideoLinkImport maxSeconds={videoImportMaxSeconds} onImport={(list) => setRefs([...refs, ...list])} />}
      {previewable && refs.length > 0 && <ReferenceCards refs={refs} numbered={numbered} inlineVideo={videoImportMaxSeconds !== undefined} remove={(id) => { void setRefs(refs.filter((ref) => ref.id !== id)); }} />}
      {!previewable && refs.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {refs.map((r) => (
            <div key={r.id} className={`relative overflow-hidden rounded-lg border border-border ${r.kind === "video" && videoImportMaxSeconds !== undefined ? "w-full" : "h-16 w-16"}`}>
              {r.kind === "video" ? <video aria-label={r.name} src={r.url} controls={videoImportMaxSeconds !== undefined} playsInline preload="none" className={videoImportMaxSeconds !== undefined ? "aspect-video w-full bg-background object-contain" : "h-full w-full object-cover"} /> : <img src={r.url} alt={r.name} className="h-full w-full object-cover" />}
              <button aria-label={t("remove_ref")} onClick={() => setRefs(refs.filter((x) => x.id !== r.id))} className="absolute end-0.5 top-0.5 rounded-full bg-background/80 p-0.5"><X className="h-3 w-3" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Choice<T extends string | number>({ label, value, options, onChange, disabled = [], fmt = String }: { label: string; value: T | null; options: T[]; onChange: (v: T) => void; disabled?: T[]; fmt?: (v: T) => string }) {
  const { t } = useI18n();
  return (
    <div>
      <p className="mb-2 text-xs text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const off = disabled.includes(o);
          return (
            <button
              key={o}
              disabled={off}
              title={off ? t("option_off") : undefined}
              onClick={() => onChange(o)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-60 ${o === value && !off ? "border-foreground" : "border-border text-muted-foreground"}`}
            >
              {off && <span className="h-1.5 w-1.5 rounded-full bg-destructive" aria-hidden="true" />}
              {fmt(o)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
