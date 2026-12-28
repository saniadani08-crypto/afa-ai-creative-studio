import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/studio/app-shell";
import { PromptBox, References } from "@/components/studio/generator";
import { Button } from "@/components/ui/button";
import type { UserAsset } from "@/lib/studio";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/image")({
  head: () => ({ meta: [{ title: "Image Generator — AFA Tech" }, { name: "description", content: "Pembuat gambar AI AFA Tech, segera hadir." }, { property: "og:title", content: "Image Generator — AFA Tech" }, { property: "og:description", content: "Segera hadir." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ImageGenerator,
});

function ImageGenerator() {
  const { t } = useI18n();
  const [prompt, setPrompt] = useState("");
  const [refs, setRefs] = useState<UserAsset[]>([]);
  return (
    <div>
      <PageHeader title={t("nav_image")} subtitle={t("image_sub")} />
      <div className="flex max-w-3xl flex-col gap-4">
        <PromptBox prompt={prompt} setPrompt={setPrompt} />
        <References refs={refs} setRefs={setRefs} accept={["image"]} />
        <Button size="lg" disabled>{t("soon")}</Button>
      </div>
    </div>
  );
}
