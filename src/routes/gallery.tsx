import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { GalleryHorizontalEnd, Search } from "lucide-react";
import { PageHeader, EmptyState, FilterChips } from "@/components/studio/app-shell";
import { GalleryCard } from "@/components/studio/gallery-card";
import { useStudio } from "@/components/studio/store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { filterGallery, type GalleryFilter, type SortOrder } from "@/lib/studio";

export const Route = createFileRoute("/gallery")({
  head: () => ({ meta: [{ title: "Galeri — AFA Tech" }, { name: "description", content: "Semua video dan gambar hasil generate." }, { property: "og:title", content: "Galeri — AFA Tech" }, { property: "og:description", content: "Hasil karya AI kamu." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Gallery,
});

function Gallery() {
  const { gallery } = useStudio();
  const { t } = useI18n();
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [sort, setSort] = useState<SortOrder>("newest");
  const [q, setQ] = useState("");
  const items = filterGallery(gallery, filter, sort, q);
  return (
    <div>
      <PageHeader title={t("nav_gallery")} subtitle={t("gallery_sub")} />
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <FilterChips value={filter} onChange={setFilter} options={[{ value: "all", label: t("all") }, { value: "video", label: t("video") }, { value: "image", label: t("image") }, { value: "favorite", label: t("favorite") }]} />
        <div className="flex gap-2">
          <div className="relative"><Search className="absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search_prompt")} className="ps-9" /></div>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortOrder)} aria-label={t("sort")} className="rounded-md border border-input bg-background px-3 text-sm">
            <option value="newest">{t("newest")}</option>
            <option value="oldest">{t("oldest")}</option>
          </select>
        </div>
      </div>
      {items.length === 0 ? (
        <EmptyState icon={GalleryHorizontalEnd} title={t("no_results")} text={t("no_results_text")} action={<Button asChild><Link to="/video">{t("make_video")}</Link></Button>} />
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{items.map((i) => <GalleryCard key={i.id} item={i} />)}</div>
      )}
    </div>
  );
}
