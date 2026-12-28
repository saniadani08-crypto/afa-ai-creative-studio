import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Choice } from "@/components/studio/generator";
import { StudioProvider } from "@/components/studio/store";
import { VideoModelControls } from "@/components/studio/video-controls";
import { translate } from "@/lib/i18n";
import { defaultVideoControls, VIDEO_MODELS, videoModelLabel, videoDurationEnabled } from "@/lib/studio";

describe("video owner controls", () => {
  it("turning a model off marks that model as maintenance", () => {
    render(<StudioProvider><VideoModelControls /></StudioProvider>);
    const toggle = screen.getByRole("switch", { name: translate("id", "toggle_model", { name: "Seedance 2.5" }) });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    const card = toggle.closest("article")!;
    expect(within(card).getByText(translate("id", "maintenance"))).toBeInTheDocument();
  });

  it("turning a resolution off records it as unavailable for that model", () => {
    render(<StudioProvider><VideoModelControls /></StudioProvider>);
    const toggle = screen.getByRole("switch", { name: translate("id", "toggle_model", { name: "Seedance 2.5" }) });
    const card = toggle.closest("article")!;
    const resolution = within(card).getByRole("button", { name: "720p" });
    fireEvent.click(resolution);
    expect(resolution).toHaveAttribute("aria-pressed", "false");
  });

  it("a disabled duration cannot be selected in the generator", () => {
    const onChange = vi.fn();
    render(<Choice label="Duration" value={5} options={[5, 15, 30]} disabled={[15]} onChange={onChange} />);
    const duration = screen.getByRole("button", { name: "15" });
    expect(duration).toBeDisabled();
    fireEvent.click(duration);
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each(VIDEO_MODELS.map((model) => [model.id, videoModelLabel(model, "id")] as const))("%s controls durations independently for each resolution", (_id, name) => {
    render(<StudioProvider><VideoModelControls /></StudioProvider>);
    const card = screen.getByRole("switch", { name: translate("id", "toggle_model", { name }) }).closest("article")!;
    const model = VIDEO_MODELS.find((m) => m.id === _id)!;
    const low = within(card).getByRole("group", { name: `Resolusi ${model.resolutions[0]!}` });
    const high = within(card).getByRole("group", { name: `Resolusi ${model.resolutions[1]!}` });
    const seconds = translate("id", "seconds", { n: 15 });
    fireEvent.click(within(low).getByRole("button", { name: seconds }));
    expect(within(low).getByRole("button", { name: seconds })).toHaveAttribute("aria-pressed", "false");
    expect(within(high).getByRole("button", { name: seconds })).toHaveAttribute("aria-pressed", "true");
    const other = translate("id", "seconds", { n: [...model.durations].reverse().find((duration) => duration !== 15)! });
    fireEvent.click(within(high).getByRole("button", { name: other }));
    expect(within(high).getByRole("button", { name: other })).toHaveAttribute("aria-pressed", "false");
    expect(within(low).getByRole("button", { name: other })).toHaveAttribute("aria-pressed", "true");
  });

  it("generator availability uses the selected resolution, including when all its durations are off", () => {
    const control = defaultVideoControls()["seedance-2.5"]!;
    control.durations["480p"]![15] = false;
    control.durations["720p"]![30] = false;
    expect(videoDurationEnabled(control, "480p", 15)).toBe(false);
    expect(videoDurationEnabled(control, "720p", 15)).toBe(true);
    expect(videoDurationEnabled(control, "720p", 30)).toBe(false);
    expect(videoDurationEnabled(control, "480p", 30)).toBe(true);
    control.durations["480p"] = { 5: false, 15: false, 30: false };
    expect([5, 15, 30].filter((d) => videoDurationEnabled(control, "480p", d))).toEqual([]);
    expect(videoDurationEnabled(control, "720p", 5)).toBe(true);
    control.resolutions["720p"] = false;
    expect(videoDurationEnabled(control, "720p", 15)).toBe(false);
    expect(videoDurationEnabled(control, null, 15)).toBe(false);
  });
});
