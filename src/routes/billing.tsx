import { createFileRoute } from "@tanstack/react-router";
import { Check, QrCode, Wallet, Zap } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/studio/app-shell";
import { CREDIT_PACKS, IDR_PER_USD, packCredits, packPricePerCredit, packPriceUsd, packSavingPct } from "@/lib/studio";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/billing")({
  validateSearch: (search): { pay?: "binance" } => (search["pay"] === "binance" ? { pay: "binance" } : {}),
  head: () => ({ meta: [{ title: "Top up Kredit — AFA Tech" }, { name: "description", content: "Pilih paket kredit untuk membuat video dan gambar AI." }, { property: "og:title", content: "Top up Kredit — AFA Tech" }, { property: "og:description", content: "Pilih paket kredit AFA Tech." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Billing,
});

const METHODS = [
  { id: "qris", label: "method_qris", note: "method_qris_note", icon: QrCode },
  { id: "binance", label: "method_binance", note: "method_binance_note", icon: Wallet },
] as const;

function Billing() {
  const { t, n, locale } = useI18n();
  const { pay } = Route.useSearch();
  const navigate = Route.useNavigate();
  const usd = pay === "binance";
  const money = (value: number, digits: number) => value.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return (
    <div>
      <PageHeader title={t("billing_title")} subtitle={t("billing_sub")} />
      <section className="mb-8">
        <h2 className="mb-4 text-lg font-medium">{t("pay_method")}</h2>
        <div role="group" aria-label={t("pay_method")} className="grid gap-4 sm:grid-cols-2">
          {METHODS.map(({ id, label, note, icon: Icon }) => {
            const on = (id === "binance") === usd;
            return (
              <button key={id} type="button" aria-pressed={on}
                onClick={() => navigate({ to: ".", search: id === "binance" ? { pay: "binance" } : {}, replace: true, resetScroll: false })}
                className={`flex items-center gap-4 rounded-2xl border bg-card p-4 text-start transition-all hover:border-silver ${on ? "border-foreground" : "border-border"}`}>
                <Icon className={`h-7 w-7 shrink-0 ${on ? "text-foreground" : "text-silver"}`} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{t(label)}</span>
                  <span className="block text-sm text-muted-foreground">{t(note)}</span>
                </span>
                {on && <Check className="h-5 w-5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        {usd && <p className="mt-3 text-xs text-muted-foreground">{t("rate_note", { n: n(IDR_PER_USD) })}</p>}
      </section>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CREDIT_PACKS.map((p) => (
          <div key={p.id} className={`group relative flex flex-col rounded-2xl border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-silver ${p.best ? "border-silver" : "border-border"}`}>
            {p.best && <span className="bg-chrome absolute -top-3 start-6 rounded-full px-3 py-0.5 text-xs font-medium text-white">{t("best_value")}</span>}
            <p className="text-sm text-muted-foreground">{p.name}</p>
            <p className="mt-3 flex items-center gap-2 text-3xl font-semibold"><Zap className="h-6 w-6 text-silver" />{n(packCredits(p))}</p>
            <p className="text-sm text-muted-foreground">{t("credits_word")}</p>
            <div className="mt-3 flex min-h-6 flex-wrap gap-2 text-xs">
              {p.bonus > 0 && (
                <>
                  <span className="rounded-full border border-silver px-2.5 py-0.5 font-medium">{t("bonus", { n: n(p.bonus) })}</span>
                  <span className="rounded-full bg-primary px-2.5 py-0.5 font-medium text-primary-foreground">{t("pack_save", { n: packSavingPct(p) })}</span>
                </>
              )}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{t("pack_base", { n: n(p.baseCredits) })}</p>
            <p className="mt-6 text-2xl font-medium"><span dir="ltr">{usd ? `$${money(packPriceUsd(p), 2)}` : `Rp ${n(p.priceIdr)}`}</span></p>
            <p className="text-xs text-muted-foreground" dir="ltr">{usd ? t("per_credit_usd", { n: money(packPriceUsd(p) / packCredits(p), 5) }) : t("per_credit", { n: money(packPricePerCredit(p), 2) })}</p>
            <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
              {(["all_models", usd ? "pay_binance" : "pay_qris", "auto_credit", "refund_fail"] as const).map((k) => (
                <li key={k} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-silver" /> {t(k)}</li>
              ))}
            </ul>
            <button onClick={() => toast(t("pay_soon"))} className={`mt-6 rounded-full py-2.5 text-sm font-medium transition-colors ${p.best ? "bg-primary text-primary-foreground" : "border border-border hover:bg-secondary"}`}>{t("topup")}</button>
          </div>
        ))}
      </div>
    </div>
  );
}
