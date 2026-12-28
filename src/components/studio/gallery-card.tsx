import { Heart, Copy, Download, Trash2, RotateCcw, Play } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { VIDEO_MODELS, videoModelLabel, expiry, type GalleryItem } from "@/lib/studio";
import { useI18n } from "@/lib/i18n";
import { useStudio } from "./store";

export function GalleryCard({ item }: { item: GalleryItem }) {
  const { toggleFavorite, removeGallery } = useStudio();
  const { t, n, locale, lang } = useI18n();
  const exp = expiry(item.createdAt, Date.now());
  const model = VIDEO_MODELS.find((m) => m.id === item.modelId);
  const copy = () => navigator.clipboard.writeText(item.prompt).then(() => toast.success(t("prompt_copied")));
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted text-start">
          {item.kind === "video" ? <video src={item.url} preload="none" className="h-full w-full object-cover" /> : <img src={item.url} alt={item.prompt} loading="lazy" className="h-full w-full object-cover" />}
          {item.kind === "video" && <Play className="absolute start-3 top-3 h-4 w-4" />}
          {item.favorite && <Heart className="absolute end-3 top-3 h-4 w-4 fill-foreground" />}
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background/90 p-3 text-xs text-muted-foreground">{model && videoModelLabel(model, lang)} · {new Date(item.createdAt).toLocaleDateString(locale)}</div>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogTitle>{model ? videoModelLabel(model, lang) : t("result")}</DialogTitle>
        {item.kind === "video" ? <video src={item.url} controls className="w-full rounded-lg" /> : <img src={item.url} alt={item.prompt} className="w-full rounded-lg" />}
        <p className="whitespace-pre-wrap text-sm">{item.prompt}</p>
        <p className="text-xs text-muted-foreground">{Object.entries(item.settings).map(([k, v]) => `${k}: ${v}`).join(" · ")} · {t("n_credits", { n: n(item.credits) })} · {t(exp.key, { n: exp.n })}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={copy}><Copy /> {t("copy_prompt")}</Button>
          <Button variant="secondary" size="sm" onClick={() => toggleFavorite(item.id)}><Heart /> {item.favorite ? t("unfavorite") : t("favorite")}</Button>
          <Button variant="secondary" size="sm" asChild><a href={item.url} download><Download /> {t("download")}</a></Button>
          <Button variant="secondary" size="sm" asChild><Link to="/video"><RotateCcw /> {t("remake")}</Link></Button>
          <Button variant="destructive" size="sm" onClick={() => confirm(t("confirm_del_result")) && removeGallery(item.id)}><Trash2 /> {t("delete")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
