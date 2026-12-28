import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StudioProvider } from "@/components/studio/store";
import { VideoModelControls } from "@/components/studio/video-controls";
import { VIDEO_MODELS, defaultVideoControls, videoCost, videoFamily, videoModelLabel, visibleMotionModels, visibleVideoModels } from "@/lib/studio";
import { translate } from "@/lib/i18n";

describe("manual server cards", () => {
  it("each base model has two extra cards with identical limits and prices", () => {
    const bases = VIDEO_MODELS.filter((model) => !model.server);
    expect(bases).toHaveLength(8);
    expect(new Set(VIDEO_MODELS.map((model) => model.id)).size).toBe(24);
    for (const base of bases) {
      const servers = VIDEO_MODELS.filter((model) => model.baseModelId === base.id);
      expect(servers.map((model) => model.server)).toEqual([2, 3]);
      for (const server of servers) {
        expect(server.resolutions).toEqual(base.resolutions);
        expect(server.durations).toEqual(base.durations);
        expect(server.modes).toEqual(base.modes);
        expect(server.refLimits).toEqual(base.refLimits);
        expect(server.maxPromptChars).toBe(base.maxPromptChars);
        for (const resolution of base.resolutions) for (const duration of base.durations) {
          expect(videoCost(server, duration, resolution)).toBe(videoCost(base, duration, resolution));
        }
      }
    }
  });

  it("the model filter shows a model with all of its servers and nothing else", () => {
    expect(videoFamily("seedance-2.5").map((model) => model.id)).toEqual(["seedance-2.5", "seedance-2.5-server-2", "seedance-2.5-server-3"]);
  });

  it("the Tersedia filter hides video and motion models that are under maintenance", () => {
    const controls = defaultVideoControls();
    controls["muse-2-server-2"]!.enabled = false;
    expect(visibleVideoModels("muse-2", true, controls).map((model) => model.id)).toEqual(["muse-2", "muse-2-server-3"]);
    expect(visibleVideoModels("muse-2", false, controls)).toHaveLength(3);
    const motion = { "kling-3-pro": true, "kling-3-pro-server-2": false, "kling-3-pro-server-3": true };
    expect(visibleMotionModels("kling-3-pro", true, true, motion).map((model) => model.id)).toEqual(["kling-3-pro", "kling-3-pro-server-3"]);
    expect(visibleMotionModels("kling-3-pro", true, false, motion)).toEqual([]);
  });

  it("manual maintenance affects only the chosen server card", () => {
    render(<StudioProvider><VideoModelControls /></StudioProvider>);
    const toggle = (id: string) => screen.getByRole("switch", { name: translate("id", "toggle_model", { name: videoModelLabel(VIDEO_MODELS.find((model) => model.id === id)!, "id") }) });
    fireEvent.click(toggle("muse-2-server-2"));
    expect(toggle("muse-2-server-2")).toHaveAttribute("aria-checked", "false");
    expect(toggle("muse-2")).toHaveAttribute("aria-checked", "true");
    expect(toggle("muse-2-server-3")).toHaveAttribute("aria-checked", "true");
    fireEvent.click(toggle("muse-2-server-2"));
    expect(toggle("muse-2-server-2")).toHaveAttribute("aria-checked", "true");
  });

  it("resolution and duration controls stay independent across server cards", () => {
    render(<StudioProvider><VideoModelControls /></StudioProvider>);
    const card = (name: string) => screen.getByRole("switch", { name: translate("id", "toggle_model", { name }) }).closest("article")!;
    const two = card("Muse 2 · Server 2");
    fireEvent.click(within(two).getByRole("button", { name: "1080p" }));
    const low = within(two).getByRole("group", { name: "Resolusi 720p" });
    fireEvent.click(within(low).getByRole("button", { name: "10 detik" }));
    expect(within(two).getByRole("button", { name: "1080p" })).toHaveAttribute("aria-pressed", "false");
    expect(within(low).getByRole("button", { name: "10 detik" })).toHaveAttribute("aria-pressed", "false");
    for (const name of ["Muse 2", "Muse 2 · Server 3"]) {
      const other = card(name);
      expect(within(other).getByRole("button", { name: "1080p" })).toHaveAttribute("aria-pressed", "true");
      expect(within(within(other).getByRole("group", { name: "Resolusi 720p" })).getByRole("button", { name: "10 detik" })).toHaveAttribute("aria-pressed", "true");
    }
  });
});