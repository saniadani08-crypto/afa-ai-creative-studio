import { describe, expect, it } from "vitest";
import { VIDEO_MODELS, videoCost } from "@/lib/studio";

const model = (id: string) => VIDEO_MODELS.find((m) => m.id === id);
const RATIOS = ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"];

describe("video model options", () => {
  it.each(["seedance-2.5", "seedance-2.5-flash"])("%s offers 5/15/30 seconds", (id) => {
    expect(model(id)?.durations).toEqual([5, 15, 30]);
  });
  it.each(["black-falcon", "black-falcon-prime"])("%s offers 5/15/30/45 seconds", (id) => {
    expect(model(id)?.durations).toEqual([5, 15, 30, 45]);
  });
  it("the original four models offer six ratios at 480p and 720p", () => {
    expect(VIDEO_MODELS).toHaveLength(24);
    for (const m of VIDEO_MODELS.filter((m) => !m.server).slice(0, 4)) {
      expect(m.aspectRatios).toEqual(RATIOS);
      expect(m.resolutions).toEqual(["480p", "720p"]);
    }
  });
  it.each(["wan-3.0", "wan-3.0-prime"])("%s offers 5/15/30 seconds, Falcon ratios, and up to 1080p", (id) => {
    expect(model(id)?.durations).toEqual([5, 15, 30]);
    expect(model(id)?.aspectRatios).toEqual(RATIOS);
    expect(model(id)?.resolutions).toEqual(["480p", "720p", "1080p"]);
  });
  it("Wan 3.0 uses a flat 300 credits and Wan 3.0 Prime a flat 600 credits per video", () => {
    const wan = model("wan-3.0")!;
    const prime = model("wan-3.0-prime")!;
    expect(videoCost(wan, 5)).toBe(300);
    expect(videoCost(wan, 30)).toBe(300);
    expect(videoCost(prime, 5)).toBe(600);
    expect(videoCost(prime, 30)).toBe(600);
  });
  it("Gemini Omni 1.2 Flash offers 5/10/15 seconds, vertical or horizontal, at 720p or 1080p", () => {
    expect(model("gemini-omni-1.2-flash")?.durations).toEqual([5, 10, 15]);
    expect(model("gemini-omni-1.2-flash")?.aspectRatios).toEqual(["9:16", "16:9"]);
    expect(model("gemini-omni-1.2-flash")?.resolutions).toEqual(["720p", "1080p"]);
  });
  it("Gemini Omni 1.2 Flash uses a flat 200 credits per video", () => {
    const gemini = model("gemini-omni-1.2-flash")!;
    expect(videoCost(gemini, 5)).toBe(200);
    expect(videoCost(gemini, 15)).toBe(200);
  });
});

import { checkRefs, refFormatOk, REF_VIDEO_MAX_BYTES, REF_AUDIO_MAX_BYTES } from "@/lib/studio";
const lim = (id: string) => VIDEO_MODELS.find((m) => m.id === id)!.refLimits!;
const img = (i: number) => ({ id: `i${i}`, kind: "image" as const, name: "a.png" });
describe("reference limits", () => {
  it("Seedance 2.5 takes 30 images, Flash 10, Falcon 50", () => {
    expect(checkRefs(lim("seedance-2.5"), Array.from({ length: 30 }, (_, i) => img(i)), {}, null)).toBeNull();
    expect(checkRefs(lim("seedance-2.5"), Array.from({ length: 31 }, (_, i) => img(i)), {}, null)?.key).toBe("ref_max_images");
    expect(checkRefs(lim("seedance-2.5-flash"), Array.from({ length: 11 }, (_, i) => img(i)), {}, null)?.key).toBe("ref_max_images");
    expect(checkRefs(lim("black-falcon-prime"), Array.from({ length: 50 }, (_, i) => img(i)), {}, null)).toBeNull();
  });
  it("Seedance allows one video and one audio up to 30.00 s", () => {
    const v = [{ id: "v1", kind: "video" as const, name: "a.mp4" }, { id: "v2", kind: "video" as const, name: "b.mov" }];
    expect(checkRefs(lim("seedance-2.5"), v, null, null)?.key).toBe("ref_max_videos");
    expect(checkRefs(lim("seedance-2.5"), [v[0]!], { v1: 30.01 }, null)?.key).toBe("ref_video_total");
    expect(checkRefs(lim("seedance-2.5"), [v[0]!], { v1: 30 }, null)).toBeNull();
  });
  it("HappyWan allows one video and one audio up to 45.00 s", () => {
    const v = [{ id: "v1", kind: "video" as const, name: "a.mp4" }];
    const a = [{ id: "a1", kind: "audio" as const, name: "a.mp3" }];
    expect(checkRefs(lim("black-falcon"), [...v, ...a], { v1: 45, a1: 45 }, null)).toBeNull();
    expect(checkRefs(lim("black-falcon"), [...v, ...a], { v1: 45.01, a1: 45 }, null)?.key).toBe("ref_video_total");
    expect(checkRefs(lim("black-falcon"), [...v, ...a], { v1: 45, a1: 45.01 }, null)?.key).toBe("ref_audio_total");
    expect(checkRefs(lim("black-falcon-prime"), [{ id: "v1", kind: "video" as const, name: "a.mp4" }, { id: "v2", kind: "video" as const, name: "b.mov" }], null, null)?.key).toBe("ref_max_videos");
    expect(checkRefs(lim("black-falcon-prime"), [{ id: "a1", kind: "audio" as const, name: "a.mp3" }, { id: "a2", kind: "audio" as const, name: "b.wav" }], null, null)?.key).toBe("ref_max_audios");
  });
  it("blocks references longer than the chosen duration", () => {
    const v = [{ id: "v1", kind: "video" as const, name: "a.mp4" }];
    expect(checkRefs(lim("seedance-2.5"), v, { v1: 30 }, 15)?.key).toBe("ref_over_duration");
    expect(checkRefs(lim("seedance-2.5"), v, { v1: 15 }, 15)).toBeNull();
  });
  it("accepts only MP4/MOV video and MP3/WAV audio", () => {
    expect(refFormatOk("video", "x.MOV")).toBe(true);
    expect(refFormatOk("video", "x.webm")).toBe(false);
    expect(refFormatOk("audio", "x.wav")).toBe(true);
    expect(refFormatOk("audio", "x.ogg")).toBe(false);
  });
});

describe("reference duration and file checks on all four models", () => {
  it.each(["seedance-2.5", "seedance-2.5-flash", "black-falcon", "black-falcon-prime"])("%s checks both media durations and byte limits", (id) => {
    for (const kind of ["video", "audio"] as const) {
      const max = kind === "video" ? REF_VIDEO_MAX_BYTES : REF_AUDIO_MAX_BYTES;
      const r = [{ id: "r", kind, name: kind === "video" ? "r.mp4" : "r.mp3", size: max }];
      expect(checkRefs(lim(id), r, { r: 15 }, 15)).toBeNull();
      expect(checkRefs(lim(id), r, { r: 30 }, 15)?.key).toBe("ref_over_duration");
      expect(checkRefs(lim(id), r, { r: lim(id).maxVideoSeconds }, null)).toBeNull();
      expect(checkRefs(lim(id), r, { r: lim(id).maxVideoSeconds + 0.01 }, null)?.key).toBe(kind === "video" ? "ref_video_total" : "ref_audio_total");
      expect(checkRefs(lim(id), [{ ...r[0]!, size: max + 1 }], { r: 15 }, 15)?.key).toBe(kind === "video" ? "ref_video_size" : "ref_audio_size");
      expect(checkRefs(lim(id), r, { r: Number.NaN }, 15)?.key).toBe("ref_unreadable");
    }
  });
  it.each(["seedance-2.5", "seedance-2.5-flash"])("%s allows only one audio", (id) => {
    expect(checkRefs(lim(id), [{ id: "a", kind: "audio", name: "a.mp3" }, { id: "b", kind: "audio", name: "b.wav" }], null, null)?.key).toBe("ref_max_audios");
  });
  it.each(["black-falcon", "black-falcon-prime"])("%s rejects image 51", (id) => {
    expect(checkRefs(lim(id), Array.from({ length: 51 }, (_, i) => img(i)), {}, null)?.key).toBe("ref_max_images");
  });
});
