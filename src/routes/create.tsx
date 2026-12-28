import { createFileRoute, Link } from "@tanstack/react-router";
import { Clapperboard, ImageIcon, VenetianMask, PersonStanding } from "lucide-react";
import { PageHeader } from "@/components/studio/app-shell";
import { useI18n } from "@/lib/i18n";
import imgVideo from "@/assets/tool-video.jpg.asset.json";
import imgGenjutsu from "@/assets/tool-genjutsu.jpg.asset.json";
import imgMotion from "@/assets/tool-motion.jpg.asset.json";
import imgImage from "@/assets/tool-image.jpg.asset.json";

export const Route = createFileRoute("/create")({
  head: () => ({ meta: [{ title: "Create — AFA Tech" }, { name: "description", content: "Pilih jenis karya yang ingin dibuat." }, { property: "og:title", content: "Create — AFA Tech" }, { property: "og:description", content: "Pilih video atau gambar." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Create,
});

function Create() {
  const { t } = useI18n();
  const cards = [
    { to: "/video", title: t("video"), text: t("create_video_text"), icon: Clapperboard, img: imgVideo.url },
    { to: "/genjutsu", title: t("nav_genjutsu"), text: t("tool_genjutsu_text"), icon: VenetianMask, img: imgGenjutsu.url },
    { to: "/motion", title: t("nav_motion"), text: t("tool_motion_text"), icon: PersonStanding, img: imgMotion.url },
    { to: "/image", title: t("image"), text: t("soon"), icon: ImageIcon, img: imgImage.url },
  ] as const;
  return (
    <div>
      <PageHeader title={t("nav_create")} subtitle={t("create_sub")} />
      <div className="grid gap-4 md:grid-cols-2">
        {cards.map(({ to, title, text, icon: Icon, img }) => (
          <Link key={to} to={to} className="group overflow-hidden rounded-3xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-silver">
            <div className="relative aspect-video overflow-hidden bg-muted">
              <img src={img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-linear-to-t from-card via-card/10 to-transparent" />
              <Icon className="absolute bottom-4 start-6 h-8 w-8 drop-shadow" />
            </div>
            <div className="px-6 pb-6 pt-2"><h2 className="text-xl font-medium">{title}</h2><p className="text-sm text-muted-foreground">{text}</p></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
