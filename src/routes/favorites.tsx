import { createFileRoute } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/studio/app-shell";
import { GalleryCard } from "@/components/studio/gallery-card";
import { useStudio } from "@/components/studio/store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/favorites")({
  head: () => ({ meta: [{ title: "Favorit — AFA Tech" }, { name: "description", content: "Karya favoritmu." }, { property: "og:title", content: "Favorit — AFA Tech" }, { property: "og:description", content: "Karya favoritmu." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Favorites,
});

function Favorites() {
    const { t } = useI18n();
    const items = useStudio().gallery.filter((i) => i.favorite);
    return (
      <div>
        <PageHeader title={t("nav_favorites")} subtitle={t("fav_sub")} />
        {items.length === 0 ? <EmptyState icon={Heart} title={t("no_fav")} text={t("no_fav_text")} /> : <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{items.map((i) => <GalleryCard key={i.id} item={i} />)}</div>}
      </div>
    );
}
