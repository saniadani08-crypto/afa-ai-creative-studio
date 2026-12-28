import { videoLengthOk } from "./studio";

export type ImportError = "import_invalid" | "import_unconnected" | "import_failed" | "import_too_long";
export class ReferenceImportError extends Error {
  constructor(public key: ImportError) { super(key); }
}

// Exact host allowlist: the VPS must repeat this validation before downloading.
export function referenceLink(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    const host = url.hostname;
    const youtube = ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)
      && ((url.pathname === "/watch" && /^[\w-]{11}$/.test(url.searchParams.get("v") ?? "")) || /^\/(shorts|embed)\/[\w-]{11}\/?$/.test(url.pathname));
    const shortYoutube = host === "youtu.be" && /^\/[\w-]{11}\/?$/.test(url.pathname);
    const tiktok = ["tiktok.com", "www.tiktok.com", "m.tiktok.com"].includes(host) && /^\/@[^/]+\/video\/\d+\/?$/.test(url.pathname);
    const shortTiktok = ["vm.tiktok.com", "vt.tiktok.com"].includes(host) && /^\/[\w-]+\/?$/.test(url.pathname);
    if (!youtube && !shortYoutube && !tiktok && !shortTiktok) return null;
    url.hash = "";
    return url.toString();
  } catch { return null; }
}

export type ImportedVideo = { url: string; name: string; duration: number; size: number };
export function importedVideo(data: unknown, maxSeconds: number): ImportedVideo {
  if (!data || typeof data !== "object") throw new ReferenceImportError("import_failed");
  const v = data as Record<string, unknown>;
  if (typeof v["duration"] !== "number" || !Number.isFinite(v["duration"]) || v["duration"] <= 0) throw new ReferenceImportError("import_failed");
  if (!videoLengthOk(v["duration"], maxSeconds)) throw new ReferenceImportError("import_too_long");
  if (typeof v["url"] !== "string" || typeof v["name"] !== "string" || !v["name"].trim() || typeof v["size"] !== "number" || !Number.isFinite(v["size"]) || v["size"] <= 0 || v["size"] > 50 * 1024 * 1024) throw new ReferenceImportError("import_failed");
  try { if (new URL(v["url"]).protocol !== "https:") throw new Error(); } catch { throw new ReferenceImportError("import_failed"); }
  return { url: v["url"], name: v["name"], duration: v["duration"], size: v["size"] };
}

// Public endpoint only. Any downloader credentials belong in the VPS/proxy, never VITE_*.
export async function importReferenceVideo(link: string, maxSeconds: number, signal: AbortSignal): Promise<ImportedVideo> {
  const url = referenceLink(link);
  if (!url) throw new ReferenceImportError("import_invalid");
  const endpoint = import.meta.env["VITE_VIDEO_IMPORT_ENDPOINT"] as string | undefined;
  if (!endpoint) throw new ReferenceImportError("import_unconnected");
  const response = await fetch(endpoint, {
    method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin",
    body: JSON.stringify({ url, maxDurationSeconds: maxSeconds }), signal,
  });
  if (response.status === 422) throw new ReferenceImportError("import_too_long");
  if (!response.ok) throw new ReferenceImportError("import_failed");
  return importedVideo(await response.json(), maxSeconds);
}