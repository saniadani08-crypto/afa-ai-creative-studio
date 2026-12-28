import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Copy, Gift, Users, Wallet } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/studio/app-shell";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/affiliate")({
  head: () => ({ meta: [{ title: "Affiliate — AFA Tech" }, { name: "description", content: "Ajak teman ke AFA Tech dan dapatkan komisi." }, { property: "og:title", content: "Affiliate — AFA Tech" }, { property: "og:description", content: "Ajak teman dan dapatkan komisi." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Affiliate,
});

function Affiliate() {
  const { t } = useI18n();
  // The link follows whatever address the site is opened on, so the owner's own domain needs no edit here.
  const [host, setHost] = useState("");
  useEffect(() => setHost(window.location.host), []);
  const link = `${host}/?ref=—`;
  const stats = [{ icon: Users, label: t("aff_invited"), value: "0" }, { icon: Gift, label: t("aff_bonus"), value: "0" }, { icon: Wallet, label: t("aff_commission"), value: "Rp0" }];
  const steps = [t("aff_s1"), t("aff_s2"), t("aff_s3")];
  return (
    <div>
      <PageHeader title={t("nav_affiliate")} subtitle={t("aff_sub")} />
      <div className="bg-chrome animate-sheen rounded-3xl p-px">
        <div className="rounded-3xl bg-card p-6 md:p-8">
          <p className="text-sm text-muted-foreground">{t("aff_link")}</p>
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <div dir="ltr" className="truncate rounded-xl border border-border bg-background px-4 py-3 font-mono text-sm">{link}</div>
            <button onClick={() => toast(t("login_first"))} className="flex items-center gap-2 rounded-xl bg-primary px-4 text-sm text-primary-foreground"><Copy className="h-4 w-4" /> {t("copy")}</button>
          </div>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5"><Icon className="h-5 w-5 text-silver" /><p className="mt-3 text-2xl font-semibold">{value}</p><p className="text-sm text-muted-foreground">{label}</p></div>
        ))}
      </div>
      <h2 className="mb-4 mt-10 text-lg font-medium">{t("how")}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (<div key={s} className="rounded-2xl border border-border p-5"><span className="text-silver-gradient text-3xl font-semibold">0{i + 1}</span><p className="mt-2">{s}</p></div>))}
      </div>
    </div>
  );
}
