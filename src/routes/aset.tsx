import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { FolderOpen, Music, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, EmptyState, FilterChips } from "@/components/studio/app-shell";
import { useStudio } from "@/components/studio/store";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { expiry, kindFromMime, type MediaKind, type UserAsset } from "@/lib/studio";

export const Route = createFileRoute("/aset")({
  head: () => ({ meta: [{ title: "Aset — AFA Tech" }, { name: "description", content: "File video, gambar, dan audio yang kamu unggah." }, { property: "og:title", content: "Aset — AFA Tech" }, { property: "og:description", content: "File unggahanmu." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Assets,
});

function Assets() {
  const { assets, addAssets, removeAsset } = useStudio();
  const { t } = useI18n();
  const [filter, setFilter] = useState<"all" | MediaKind>("all");
  const input = useRef<HTMLInputElement>(null);
  const upload = (files: FileList | null) => {
    const out: UserAsset[] = [];
    for (const f of Array.from(files ?? [])) {
      const kind = kindFromMime(f.type);
      if (!kind) { toast.error(t("unsupported", { name: f.name })); continue; }
      out.push({ id: crypto.randomUUID(), kind, name: f.name, url: URL.createObjectURL(f), size: f.size, createdAt: Date.now() });
    }
    addAssets(out);
  };
  const items = assets.filter((a) => filter === "all" || a.kind === filter);
  return (
    <div>
      <PageHeader title={t("nav_assets")} subtitle={t("assets_sub")}>
        <Button onClick={() => input.current?.click()}><Upload /> {t("upload")}</Button>
      </PageHeader>
      <input ref={input} type="file" multiple hidden accept="image/*,video/*,audio/*" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
      <div className="mb-6"><FilterChips value={filter} onChange={setFilter} options={[{ value: "all", label: t("all") }, { value: "video", label: t("video") }, { value: "image", label: t("image") }, { value: "audio", label: t("audio") }]} /></div>
      {items.length === 0 ? <EmptyState icon={FolderOpen} title={t("no_assets")} text={t("no_assets_text")} /> : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {items.map((a) => { const exp = expiry(a.createdAt, Date.now()); return (
            <div key={a.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="grid aspect-square place-items-center bg-muted">
                {a.kind === "image" && <img src={a.url} alt={a.name} className="h-full w-full object-cover" />}
                {a.kind === "video" && <video src={a.url} controls preload="metadata" className="h-full w-full object-cover" />}
                {a.kind === "audio" && <div className="flex w-full flex-col items-center gap-3 p-3"><Music className="h-8 w-8 text-silver" /><audio src={a.url} controls className="w-full" /></div>}
              </div>
              <div className="flex items-center gap-2 p-3">
                <div className="min-w-0 flex-1"><p className="truncate text-sm">{a.name}</p><p className="text-xs text-muted-foreground">{t(exp.key, { n: exp.n })}</p></div>
                <Button variant="ghost" size="icon" aria-label={t("del_asset")} onClick={() => confirm(t("confirm_del_asset")) && removeAsset(a.id)}><Trash2 /></Button>
              </div>
            </div>
          ); })}
        </div>
      )}
    </div>
  );
}
