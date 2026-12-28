import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { LayoutDashboard, Sparkles, Clapperboard, ImageIcon, GalleryHorizontalEnd, FolderOpen, Heart, CreditCard, Settings, CircleChevronLeft, PanelRight, KeyRound } from "lucide-react";
import { Logo, Wordmark } from "./logo";
import { AuthDialog } from "./auth-dialog";
import { useI18n, LANGS, LANG_META } from "@/lib/i18n";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Gift, Globe, Zap, VenetianMask, PersonStanding, Circle, CircleCheck } from "lucide-react";

const NAV = [
  { to: "/", key: "nav_dashboard", icon: LayoutDashboard },
  { to: "/create", key: "nav_create", icon: Sparkles },
  { to: "/video", key: "nav_video", icon: Clapperboard },
  { to: "/genjutsu", key: "nav_genjutsu", icon: VenetianMask },
  { to: "/motion", key: "nav_motion", icon: PersonStanding },
  { to: "/image", key: "nav_image", icon: ImageIcon },
  { to: "/gallery", key: "nav_gallery", icon: GalleryHorizontalEnd },
  { to: "/aset", key: "nav_assets", icon: FolderOpen },
  { to: "/billing", key: "nav_credits", icon: CreditCard },
  { to: "/affiliate", key: "nav_affiliate", icon: Gift },
  { to: "/api", key: "nav_api", icon: KeyRound },
  { to: "/settings", key: "nav_settings", icon: Settings },
] as const;

const MOBILE = ["/", "/create", "/gallery", "/aset", "/settings"];

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [auth, setAuth] = useState<"in" | "up" | null>(null);
  const { lang, setLang, t } = useI18n();
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className={`sticky top-0 hidden h-screen shrink-0 flex-col border-e border-sidebar-border bg-sidebar transition-all md:flex ${collapsed ? "w-16" : "w-60"}`}>
        <div className={`flex h-14 shrink-0 items-center gap-2 ${collapsed ? "justify-center" : "justify-between px-5"}`}>
          {!collapsed && <span className="text-sm font-semibold">{t("sidebar_menu")}</span>}
          <button onClick={() => setCollapsed((c) => !c)} aria-label={t(collapsed ? "expand_aria" : "collapse_aria")} aria-expanded={!collapsed} aria-controls="desktop-menu" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sidebar-primary hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-primary">
            {collapsed ? <PanelRight className="h-6 w-6" /> : <CircleChevronLeft className="h-6 w-6 rtl:rotate-180" />}
          </button>
        </div>
        <nav id="desktop-menu" aria-label={t("sidebar_menu")} className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2 pb-3">
          {NAV.map(({ to, key, icon: Icon }) => (
            <Link key={to} to={to} activeOptions={{ exact: to === "/" }} title={t(key)} aria-label={t(key)}
              className={`flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-sidebar-primary ${collapsed ? "justify-center" : ""}`}
              activeProps={{ className: "!bg-sidebar-primary !text-sidebar-primary-foreground hover:!bg-sidebar-primary hover:!text-sidebar-primary-foreground", "aria-current": "page" }}>
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="truncate">{t(key)}</span>}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/80 px-4 backdrop-blur md:px-8">
          <Logo className="h-9 w-9 shrink-0" />
          <Wordmark />
          <div className="ms-auto flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger aria-label={t("lang_aria")} className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground">
                <Globe className="h-3.5 w-3.5" /> {LANG_META[lang].code}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup value={lang} onValueChange={(v) => { const next = LANGS.find((l) => l === v); if (next) setLang(next); }}>
                  {LANGS.map((l) => <DropdownMenuRadioItem key={l} value={l}>{LANG_META[l].label}</DropdownMenuRadioItem>)}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Link to="/billing" className="hidden items-center gap-1.5 rounded-full border border-silver/50 px-3 py-1.5 text-xs hover:bg-secondary sm:flex"><Zap className="h-3.5 w-3.5 text-silver" /> {t("topup")}</Link>
            <button onClick={() => setAuth("up")} className="hidden rounded-full px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground sm:block">{t("signup")}</button>
            <button onClick={() => setAuth("in")} className="shrink-0 whitespace-nowrap rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90">{t("login")}</button>
          </div>
        </header>
        <AuthDialog open={auth !== null} onOpenChange={(o) => !o && setAuth(null)} initial={auth ?? "in"} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-8">{children}</main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-sidebar/95 backdrop-blur md:hidden">
        {NAV.filter((n) => MOBILE.includes(n.to)).map(({ to, key, icon: Icon }) => (
          <Link key={to} to={to} activeOptions={{ exact: to === "/" }} className="flex flex-col items-center gap-1 py-2.5 text-[11px] text-muted-foreground" activeProps={{ className: "!text-foreground" }}>
            <Icon className="h-5 w-5" />
            <span className="max-w-full truncate px-1">{t(key)}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: typeof Heart; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-20 text-center">
      <Icon className="h-10 w-10 text-silver" />
      <h2 className="mt-4 font-medium">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

// An on/off filter that narrows whichever model chip is chosen.
export function AvailableToggle({ pressed, onChange }: { pressed: boolean; onChange: (pressed: boolean) => void }) {
  const { t } = useI18n();
  return (
    <button type="button" aria-pressed={pressed} onClick={() => onChange(!pressed)}
      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm transition-colors ${pressed ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"}`}>
      {pressed ? <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" /> : <Circle className="h-3.5 w-3.5" aria-hidden="true" />}
      {t("available")}
    </button>
  );
}

export function FilterChips<T extends string>({ value, onChange, options, lead }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; lead?: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-2">
      {lead}
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${value === o.value ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
