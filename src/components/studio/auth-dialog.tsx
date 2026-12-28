import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import bg from "@/assets/login-bg.jpg.asset.json";
import { Logo } from "./logo";
import { useI18n } from "@/lib/i18n";

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-16.6z" />
      <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
    </svg>
  );
}

export function AuthDialog({ open, onOpenChange, initial = "in" }: { open: boolean; onOpenChange: (o: boolean) => void; initial?: "in" | "up" }) {
  const { t } = useI18n();
  const [mode, setMode] = useState<"in" | "up">(initial);
  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (o) setMode(initial); }}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-4xl overflow-hidden rounded-2xl border-border p-0">
        <div className="relative min-h-[26rem] w-full sm:aspect-video sm:min-h-0">
          <img src={bg.url} alt="" className="absolute inset-0 h-full w-full object-cover object-[78%_center] sm:object-center" />
          <div className="absolute inset-0 bg-linear-to-r rtl:bg-linear-to-l from-black/90 via-black/70 to-black/40 sm:via-black/60 sm:to-transparent" />
          <div className="relative flex min-h-[26rem] max-w-sm flex-col justify-center gap-4 p-6 sm:h-full sm:min-h-0 sm:p-10">
            <Logo className="h-12 w-12" />
            <div className="flex w-fit rounded-full border border-white/20 bg-black/40 p-1 text-sm backdrop-blur">
              {(["in", "up"] as const).map((m) => (
                <button key={m} onClick={() => setMode(m)} className={`rounded-full px-4 py-1.5 transition-colors ${mode === m ? "bg-white text-black" : "text-white/70 hover:text-white"}`}>
                  {m === "in" ? t("login") : t("signup")}
                </button>
              ))}
            </div>
            <div>
              <DialogTitle className="text-2xl font-semibold text-white sm:text-3xl">{mode === "in" ? t("auth_title_in") : t("auth_title_up")}</DialogTitle>
              <DialogDescription className="mt-1 text-white/70">{t("auth_sub")}</DialogDescription>
            </div>
            <button onClick={() => toast(t("auth_soon"))} className="flex items-center justify-center gap-3 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#1f1f1f] transition-transform hover:scale-[1.02]">
              <GoogleG /> {mode === "in" ? t("google_in") : t("google_up")}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
