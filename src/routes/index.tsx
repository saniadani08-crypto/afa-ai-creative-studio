import { createFileRoute, Link } from "@tanstack/react-router";
import { Clapperboard, ImageIcon, FolderOpen, GalleryHorizontalEnd, Sparkles, VenetianMask, PersonStanding } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Logo } from "@/components/studio/logo";
import { ModelGlyph } from "@/components/studio/model-glyph";
import { useStudio } from "@/components/studio/store";
import { VIDEO_MODELS, videoModelLabel } from "@/lib/studio";
import { useI18n } from "@/lib/i18n";
import imgVideo from "@/assets/tool-video.jpg.asset.json";
import imgGenjutsu from "@/assets/tool-genjutsu.jpg.asset.json";
import imgMotion from "@/assets/tool-motion.jpg.asset.json";
import imgImage from "@/assets/tool-image.jpg.asset.json";
import imgGallery from "@/assets/tool-gallery.jpg.asset.json";
import imgAssets from "@/assets/tool-assets.jpg.asset.json";
import heroBg from "@/assets/auth-bg.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "AFA Tech — Create Beyond Imagination" }, { name: "description", content: "AFA Tech Studio: buat video dan gambar dengan AI." }, { property: "og:title", content: "AFA Tech Studio" }, { property: "og:description", content: "Create Beyond Imagination." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Dashboard,
});

const FAQ = [["faq_q1", "faq_a1"], ["faq_q2", "faq_a2"], ["faq_q3", "faq_a3"], ["faq_q4", "faq_a4"], ["faq_q5", "faq_a5"], ["faq_q6", "faq_a6"]] as const;

function Dashboard() {
  const { gallery, assets } = useStudio();
  const { t, lang } = useI18n();
  const tools = [
    { to: "/video", label: t("nav_video"), text: t("tool_video_text"), icon: Clapperboard, img: imgVideo.url },
    { to: "/genjutsu", label: t("nav_genjutsu"), text: t("tool_genjutsu_text"), icon: VenetianMask, img: imgGenjutsu.url },
    { to: "/motion", label: t("nav_motion"), text: t("tool_motion_text"), icon: PersonStanding, img: imgMotion.url },
    { to: "/image", label: t("nav_image"), text: t("soon"), icon: ImageIcon, img: imgImage.url },
    { to: "/gallery", label: t("nav_gallery"), text: t("n_results", { n: gallery.length }), icon: GalleryHorizontalEnd, img: imgGallery.url },
    { to: "/aset", label: t("nav_assets"), text: t("n_files", { n: assets.length }), icon: FolderOpen, img: imgAssets.url },
  ];
  return (
    <div className="flex flex-col gap-14">
      <section className="relative overflow-hidden rounded-3xl border border-border">
        <img src={heroBg.url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-linear-to-r rtl:bg-linear-to-l from-background via-background/70 to-transparent" />
        <div className="relative flex min-h-[420px] max-w-xl flex-col justify-center gap-5 p-8 md:p-12">
          <Logo className="animate-floaty h-16 w-16" />
          <h1 className="text-4xl font-semibold tracking-tight md:text-6xl"><span className="text-silver-gradient animate-sheen">{t("hero_title")}</span></h1>
          <p className="text-muted-foreground">{t("hero_sub")}</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/create" className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-transform hover:scale-105"><Sparkles className="h-4 w-4" /> {t("start")}</Link>
            <Link to="/gallery" className="rounded-full border border-border bg-background/50 px-5 py-2.5 text-sm backdrop-blur hover:border-silver">{t("explore")}</Link>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-medium">{t("tools")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map(({ to, label, text, icon: Icon, img }) => (
            <Link key={to} to={to} className="group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-silver">
              <div className="relative aspect-video overflow-hidden bg-muted">
                <img src={img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-linear-to-t from-card via-card/10 to-transparent" />
                <Icon className="absolute bottom-3 start-4 h-7 w-7 drop-shadow" />
              </div>
              <div className="p-4"><p className="font-medium">{label}</p><p className="text-sm text-muted-foreground">{text}</p></div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-medium">{t("models")}</h2>
        <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VIDEO_MODELS.filter((m) => !m.server).map((m) => (
            <Link key={m.id} to="/video" search={{ model: m.id }} className="group relative h-full min-w-0 overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-silver">
              {m.cover && (
                <>
                  <img src={m.cover} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[85%_50%] transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-linear-to-t from-card via-card/75 to-card/25" />
                </>
              )}
              <div className="relative flex min-w-0 flex-col">
                <ModelGlyph glyph={m.glyph} icon={m.icon} className="h-14 w-14 shrink-0 transition-transform group-hover:rotate-6" />
                <p className="mt-5 text-lg font-medium wrap-break-word">{videoModelLabel(m, lang)}</p>
                <p className={`text-sm ${m.cover ? "text-foreground" : "text-muted-foreground"}`}>{m.description[lang]}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-medium">{t("faq_title")}</h2>
        <p className="mb-4 text-sm text-muted-foreground">{t("faq_sub")}</p>
        <Accordion type="single" collapsible className="rounded-2xl border border-border bg-card px-5">
          {FAQ.map(([q, a]) => (
            <AccordionItem key={q} value={q} className="border-border last:border-b-0">
              <AccordionTrigger className="text-start text-base">{t(q)}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{t(a)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
