import { useState } from "react";
import { Music2, Play, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { referenceNumbers, sortReferences } from "@/lib/reference-labels";
import type { UserAsset } from "@/lib/studio";

export function ReferenceCards({ refs, remove, numbered, inlineVideo }: { refs: UserAsset[]; remove: (id: string) => void; numbered: boolean; inlineVideo: boolean }) {
  refs = numbered ? sortReferences(refs) : refs;
  const { t } = useI18n();
  const [previewId, setPreviewId] = useState<string | null>(null);
  const numbers = referenceNumbers(refs);
  const preview = refs.find((ref) => ref.id === previewId);
  const label = (ref: UserAsset, index: number) => numbered ? t(ref.kind === "image" ? "ref_image_n" : ref.kind === "video" ? "ref_video_n" : "ref_audio_n", { n: numbers[index] ?? 1 }) : ref.name;
  return <>
    <div className="mt-3 flex flex-wrap gap-3">
      {refs.map((ref, index) => {
        const fullVideo = inlineVideo && ref.kind === "video";
        const name = label(ref, index);
        return <div key={ref.id} className={fullVideo ? "relative w-full overflow-hidden rounded-lg border border-border" : "relative w-20"}>
          {fullVideo ? <video aria-label={ref.name} src={ref.url} controls playsInline preload="none" className="aspect-video w-full bg-background object-contain" /> :
            <button type="button" aria-label={t("preview_ref", { name })} onClick={() => setPreviewId(ref.id)} className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {ref.kind === "image" ? <img src={ref.url} alt={ref.name} loading="lazy" className="h-full w-full object-cover" /> : ref.kind === "video" ? <><video src={ref.url} playsInline preload="none" className="h-full w-full object-cover" /><Play className="absolute h-5 w-5" /></> : <Music2 className="h-6 w-6 text-muted-foreground" />}
            </button>}
          {numbered && <p dir="ltr" className="mt-1 text-center text-xs font-medium">{name}</p>}
          <button type="button" aria-label={t("remove_ref")} onClick={() => remove(ref.id)} className="absolute end-0.5 top-0.5 rounded-full bg-background/90 p-1"><X className="h-3 w-3" /></button>
        </div>;
      })}
    </div>
    <Dialog open={!!preview} onOpenChange={(open) => { if (!open) setPreviewId(null); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-auto rounded-xl">
        <DialogTitle className="break-words pe-6">{preview ? label(preview, refs.indexOf(preview)) : t("references")}</DialogTitle>
        <DialogDescription className="break-words">{preview?.name}</DialogDescription>
        {preview?.kind === "image" && <img src={preview.url} alt={preview.name} className="max-h-[65dvh] w-full object-contain" />}
        {preview?.kind === "video" && <video aria-label={preview.name} src={preview.url} controls playsInline preload="none" className="max-h-[65dvh] w-full bg-background object-contain" />}
        {preview?.kind === "audio" && <audio aria-label={preview.name} src={preview.url} controls preload="none" className="w-full" />}
      </DialogContent>
    </Dialog>
  </>;
}