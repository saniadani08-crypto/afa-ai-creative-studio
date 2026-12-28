import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@tanstack/react-router";
import { Link2, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { importReferenceVideo, ReferenceImportError, type ImportError } from "@/lib/reference-import";
import type { UserAsset } from "@/lib/studio";

export function VideoLinkImport({ maxSeconds, onImport }: { maxSeconds: number; onImport: (assets: UserAsset[]) => void | Promise<void> }) {
  const { t } = useI18n();
  const hydrated = useHydrated();
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ImportError | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const run = async () => {
    const controller = new AbortController();
    request.current = controller;
    setBusy(true); setError(null);
    try {
      const result = await importReferenceVideo(link, maxSeconds, controller.signal);
      if (controller.signal.aborted) return;
      await onImport([{ id: crypto.randomUUID(), kind: "video", name: result.name, url: result.url, size: result.size, createdAt: Date.now() }]);
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof ReferenceImportError ? e.key : "import_failed");
    } finally { if (!controller.signal.aborted) setBusy(false); }
  };
  return (
    <div className="mt-4 border-t border-border pt-4">
      <label className="mb-2 flex items-center gap-2 text-sm font-medium"><Link2 className="h-4 w-4" />{t("import_link_label")}</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input aria-label={t("import_link_label")} type="url" dir="ltr" value={link} disabled={busy || !hydrated} onChange={(e) => { setLink(e.target.value); setError(null); }} placeholder={t("import_link_ph")} className="min-w-0 flex-1" />
        <Button variant="secondary" disabled={busy || !link.trim()} onClick={run} className="shrink-0">{busy && <LoaderCircle className="h-4 w-4 animate-spin" />}{t(busy ? "import_loading" : "import_video")}</Button>
      </div>
      {busy && <p role="status" className="mt-2 text-xs text-muted-foreground">{t("import_loading")}</p>}
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{t(error, { n: maxSeconds })}</p>}
    </div>
  );
}