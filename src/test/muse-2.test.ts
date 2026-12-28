import { describe, expect, it } from "vitest";
import { checkModeRefs, VIDEO_MODELS, videoCost } from "@/lib/studio";

const muse = VIDEO_MODELS.find((model) => model.id === "muse-2")!;
const image = (id: number) => ({ id: `image-${id}`, kind: "image" as const, name: `${id}.png` });
const images = (count: number) => Array.from({ length: count }, (_, index) => image(index));

describe("Muse 2", () => {
  it("offers the requested modes, prompt limit, ratios, resolutions, and durations", () => {
    expect(muse.modes?.map((mode) => mode.id)).toEqual(["text-to-video", "frame-to-video", "reference-to-video"]);
    expect(muse.maxPromptChars).toBe(12000);
    expect(muse.aspectRatios).toEqual(["9:16", "16:9", "1:1", "4:3", "3:4", "21:9"]);
    expect(muse.resolutions).toEqual(["720p", "1080p"]);
    expect(muse.durations).toEqual([10, 15, 30, 45, 60]);
  });

  it.each([
    [10, 100, 200],
    [15, 125, 225],
    [30, 200, 300],
    [45, 300, 400],
    [60, 400, 500],
  ])("charges the correct credits for %i seconds", (duration, at720, at1080) => {
    expect(videoCost(muse, duration, "720p")).toBe(at720);
    expect(videoCost(muse, duration, "1080p")).toBe(at1080);
  });

  it("requires exactly one starting image in Frame to Video", () => {
    const frame = muse.modes?.find((mode) => mode.id === "frame-to-video")!;
    expect(checkModeRefs(frame, [], {}, 10)).toEqual({ key: "ref_min_images", n: 1 });
    expect(checkModeRefs(frame, images(1), {}, 10)).toBeNull();
    expect(checkModeRefs(frame, images(2), {}, 10)).toEqual({ key: "ref_max_images", n: 1 });
  });

  it("accepts up to 20 images in Reference to Video", () => {
    const reference = muse.modes?.find((mode) => mode.id === "reference-to-video")!;
    expect(checkModeRefs(reference, images(20), {}, 10)).toBeNull();
    expect(checkModeRefs(reference, images(21), {}, 10)).toEqual({ key: "ref_max_images", n: 20 });
  });
});
