import { describe, expect, it } from "vitest";
import { GENJUTSU, genjutsuCost, genjutsuVideoOk, pickGenjutsuServer, ratioLabel, roomFor } from "@/lib/studio";

describe("Genjutsu limits", () => {
  it("accepts a reference video up to 30.00 seconds and no longer", () => {
    expect(genjutsuVideoOk(30)).toBe(true);
    expect(genjutsuVideoOk(12.4)).toBe(true);
    expect(genjutsuVideoOk(30.01)).toBe(false);
    expect(genjutsuVideoOk(Number.NaN)).toBe(false);
  });
  it("takes at most 10 reference images", () => {
    expect(GENJUTSU.maxImages).toBe(10);
    expect(roomFor(0, 11, GENJUTSU.maxImages)).toBe(10);
    expect(roomFor(8, 5, GENJUTSU.maxImages)).toBe(2);
    expect(roomFor(10, 1, GENJUTSU.maxImages)).toBe(0);
  });
  it("allows prompts up to 10,000 characters", () => {
    expect(GENJUTSU.maxPromptChars).toBe(10000);
  });
  it("offers 720p and 1080p", () => {
    expect(GENJUTSU.resolutions.map((r) => r.id)).toEqual(["720p", "1080p"]);
  });
  it("costs a flat 400 credits at 720p and 500 at 1080p", () => {
    expect(genjutsuCost("720p")).toBe(400);
    expect(genjutsuCost("1080p")).toBe(500);
  });
  it("provides Server 1 to Server 3", () => {
    expect(GENJUTSU.servers).toEqual([1, 2, 3]);
  });
  it("never uses a server that is under maintenance", () => {
    expect(pickGenjutsuServer(2, true, { 1: true, 2: true, 3: true })).toBe(2);
    expect(pickGenjutsuServer(2, true, { 1: true, 2: false, 3: true })).toBe(1);
    expect(pickGenjutsuServer(1, true, { 1: false, 2: false, 3: false })).toBeNull();
    expect(pickGenjutsuServer(1, false, { 1: true, 2: true, 3: true })).toBeNull();
  });
  it("names the ratio of the reference video", () => {
    expect(ratioLabel(1280, 720)).toBe("16:9");
    expect(ratioLabel(1080, 1920)).toBe("9:16");
    expect(ratioLabel(0, 720)).toBeNull();
  });
});
