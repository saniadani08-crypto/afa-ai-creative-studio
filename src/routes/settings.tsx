import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronRight, CircleUserRound, CreditCard, Gift, KeyRound, LogOut, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/studio/app-shell";
import { AuthDialog } from "@/components/studio/auth-dialog";
import { useStudio } from "@/components/studio/store";
import { isAdmin } from "@/lib/studio";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — AFA Tech" }, { name: "description", content: "Akun AFA Tech: kredit, affiliate, API key, dan log out." }, { property: "og:title", content: "Settings — AFA Tech" }, { property: "og:description", content: "Akun, kredit, affiliate, dan API key AFA Tech." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: SettingsPage,
});

const ROW = "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-silver";

function SettingsPage() {
  const { t } = useI18n();
  const { user, signOut } = useStudio();
  const [auth, setAuth] = useState(false);
  // Credits already sits in the desktop sidebar, so it shows here on phones only.
  const items = [
    { to: "/billing", icon: CreditCard, label: t("nav_credits"), text: t("settings_credits_text"), phoneOnly: true },
    { to: "/affiliate", icon: Gift, label: t("nav_affiliate"), text: t("settings_aff_text"), phoneOnly: false },
    { to: "/api", icon: KeyRound, label: t("nav_api"), text: t("api_subtitle"), phoneOnly: false },
  ] as const;
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={t("nav_settings")} />
      <section className="flex flex-col items-center rounded-3xl border border-border bg-card px-6 py-8 text-center">
        <CircleUserRound className="h-16 w-16 text-silver" aria-hidden="true" />
        <p dir={user ? "ltr" : undefined} className="mt-3 max-w-full truncate font-medium">{user ? user.email : t("settings_guest")}</p>
        {!user && <p className="mt-1 text-sm text-muted-foreground">{t("settings_guest_text")}</p>}
        {user ? (
          <button type="button" onClick={signOut} className="mt-5 inline-flex items-center gap-2 rounded-full border border-border px-5 py-2 text-sm hover:border-silver"><LogOut className="h-4 w-4 rtl:rotate-180" aria-hidden="true" /> {t("logout")}</button>
        ) : (
          <button type="button" onClick={() => setAuth(true)} className="mt-5 rounded-full bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">{t("login")}</button>
        )}
      </section>
      <nav aria-label={t("settings_menu")} className="mt-6 flex flex-col gap-3">
        {items.map(({ to, icon: Icon, label, text, phoneOnly }) => (
          <Link key={to} to={to} className={`${ROW} ${phoneOnly ? "md:hidden" : ""}`}>
            <Icon className="h-5 w-5 shrink-0 text-silver" aria-hidden="true" />
            <span className="min-w-0"><span className="block font-medium">{label}</span><span className="block text-sm text-muted-foreground">{text}</span></span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
          </Link>
        ))}
        {isAdmin(user?.email) && (
          <Link to="/admin" className={ROW}>
            <ShieldCheck className="h-5 w-5 shrink-0 text-silver" aria-hidden="true" />
            <span className="min-w-0"><span className="block font-medium">{t("admin_panel")}</span><span className="block text-sm text-muted-foreground">{t("admin_panel_text")}</span></span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
          </Link>
        )}
      </nav>
      <AuthDialog open={auth} onOpenChange={setAuth} />
    </div>
  );
}
