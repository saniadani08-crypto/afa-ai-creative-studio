import { describe, expect, it } from "vitest";
import { referenceNumbers, sortReferences } from "@/lib/reference-labels";

describe("reference numbering", () => {
  it("keeps later images ahead of video and audio without changing order within a kind", () => {
    const refs = [{ kind: "image", id: "i1" }, { kind: "video", id: "v1" }, { kind: "audio", id: "a1" }, { kind: "image", id: "i2" }, { kind: "video", id: "v2" }] as const;
    expect(sortReferences([...refs]).map((r) => r.id)).toEqual(["i1", "i2", "v1", "v2", "a1"]);
    expect(refs.map((r) => r.id)).toEqual(["i1", "v1", "a1", "i2", "v2"]);
  });
  it("numbers images, videos and audio independently in attachment order", () => {
    expect(referenceNumbers([{ kind: "image" }, { kind: "video" }, { kind: "image" }, { kind: "audio" }, { kind: "video" }, { kind: "audio" }, { kind: "image" }])).toEqual([1, 1, 2, 1, 2, 2, 3]);
  });
  it("recomputes each kind's sequence after removal", () => {
    const refs = [{ kind: "image" }, { kind: "video" }, { kind: "image" }] as const;
    expect(referenceNumbers(refs.filter((_, index) => index !== 0))).toEqual([1, 1]);
  });
});