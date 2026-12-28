import { afterEach, describe, expect, it, vi } from "vitest";
import { importedVideo, importReferenceVideo, referenceLink } from "@/lib/reference-import";

describe("reference video import", () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
  it("accepts YouTube and TikTok video links", () => {
    for (const url of ["https://youtu.be/abcdefghijk", "https://www.youtube.com/watch?v=abcdefghijk", "https://youtube.com/shorts/abcdefghijk", "https://www.tiktok.com/@creator/video/123456", "https://vm.tiktok.com/Zabc123/"]) expect(referenceLink(url)).not.toBeNull();
  });
  it("rejects unrelated hosts, disguised domains, credentials, and non-video links", () => {
    for (const url of ["https://youtube.com.evil.test/watch?v=abcdefghijk", "https://evil.test", "http://youtu.be/abcdefghijk", "https://user@youtu.be/abcdefghijk", "https://youtube.com/", "https://tiktok.com/@creator", "https://localhost/video", "invalid"]) expect(referenceLink(url)).toBeNull();
  });
  const video = { url: "https://media.example.com/video.mp4", name: "Reference", duration: 30, size: 1000 };
  it("does not pretend to download when the VPS endpoint is absent", async () => {
    vi.stubEnv("VITE_VIDEO_IMPORT_ENDPOINT", "");
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    await expect(importReferenceVideo("https://youtu.be/abcdefghijk", 30, new AbortController().signal)).rejects.toThrow("import_unconnected");
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("sends a validated link to the configured endpoint and accepts its video", async () => {
    vi.stubEnv("VITE_VIDEO_IMPORT_ENDPOINT", "/api/reference-video/import");
    const fetcher = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => video }); vi.stubGlobal("fetch", fetcher);
    const signal = new AbortController().signal;
    await expect(importReferenceVideo("https://youtu.be/abcdefghijk", 30, signal)).resolves.toEqual(video);
    expect(fetcher).toHaveBeenCalledWith("/api/reference-video/import", expect.objectContaining({ method: "POST", body: JSON.stringify({ url: "https://youtu.be/abcdefghijk", maxDurationSeconds: 30 }), signal }));
  });
  it("rejects over-limit results from the VPS", async () => {
    vi.stubEnv("VITE_VIDEO_IMPORT_ENDPOINT", "/api/reference-video/import");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ ...video, duration: 30.01 }) }));
    await expect(importReferenceVideo("https://youtu.be/abcdefghijk", 30, new AbortController().signal)).rejects.toThrow("import_too_long");
  });
  it("accepts exactly 30.00 seconds and rejects anything longer", () => {
    expect(importedVideo(video, 30)).toEqual(video);
    expect(() => importedVideo({ ...video, duration: 30.001 }, 30)).toThrow("import_too_long");
  });
  it("rejects invalid durations, media URLs and files above 50 MB", () => {
    for (const patch of [{ duration: NaN }, { duration: 0 }, { url: "javascript:alert(1)" }, { size: 50 * 1024 * 1024 + 1 }]) expect(() => importedVideo({ ...video, ...patch }, 30)).toThrow("import_failed");
  });
});