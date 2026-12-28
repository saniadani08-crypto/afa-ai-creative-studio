import { describe, it, expect } from "vitest";
import { filterGallery, type GalleryItem } from "@/lib/studio";

const mk = (id: string, kind: "video" | "image", createdAt: number, favorite = false): GalleryItem => ({ id, kind, url: "", prompt: id, modelId: "x", settings: {}, credits: 0, createdAt, favorite });
const items = [mk("a", "video", 1), mk("b", "image", 3, true), mk("c", "video", 2)];

describe("filterGallery", () => {
  it("filters by video", () => expect(filterGallery(items, "video", "newest", "").map((i) => i.id)).toEqual(["c", "a"]));
  it("filters favorites", () => expect(filterGallery(items, "favorite", "newest", "").map((i) => i.id)).toEqual(["b"]));
  it("sorts oldest first", () => expect(filterGallery(items, "all", "oldest", "").map((i) => i.id)).toEqual(["a", "c", "b"]));
});

import { VIDEO_MODELS } from "@/lib/studio";
describe("prompt limits", () => {
  const max = (id: string) => VIDEO_MODELS.find((m) => m.id === id)?.maxPromptChars;
  it("Seedance 2.5 allows 20,000", () => expect(max("seedance-2.5")).toBe(20000));
  it("HappyWan allows 20,000", () => expect(max("black-falcon")).toBe(20000));
  it("Seedance 2.5 Flash allows 15,000", () => expect(max("seedance-2.5-flash")).toBe(15000));
});
