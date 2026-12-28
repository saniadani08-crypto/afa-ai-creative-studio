import type { VideoModel } from "@/lib/studio";

// Original abstract marks, not the providers' official logos.
export function ModelGlyph({ glyph, icon, className = "h-10 w-10" }: { glyph: VideoModel["glyph"]; icon?: string | undefined; className?: string }) {
  const paths = {
    wave: "M4 24c5-10 9-10 14 0s9 10 14 0M4 16c5-10 9-10 14 0s9 10 14 0",
    bolt: "M20 3 8 21h9l-3 12 12-18h-9z",
    wing: "M3 26c8-2 14-8 17-20 1 9 6 15 13 17-7 0-12 3-15 8-3-4-8-5-15-5z",
    crest: "M3 28c8-2 14-8 17-18 1 8 6 13 13 15-7 0-12 2-15 7-3-4-8-4-15-4zM20 2l1.5 3.5L25 7l-3.5 1.5L20 12l-1.5-3.5L15 7l3.5-1.5z",
  } as const;
  // Uploaded icons are transparent artwork and are shown without the boxed background.
  if (icon) return <img src={icon} alt="" width={256} height={256} className={`${className} object-contain`} />;
  return (
    <div className={`${className} grid place-items-center rounded-lg border border-border bg-muted`}>
      <svg viewBox="0 0 36 36" className="h-3/5 w-3/5 fill-none stroke-foreground" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path d={paths[glyph]} />
      </svg>
    </div>
  );
}
