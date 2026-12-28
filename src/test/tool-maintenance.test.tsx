import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StudioProvider, useStudio } from "@/components/studio/store";
import { ToolMaintenanceControls } from "@/components/studio/tool-controls";
import { MOTION_CONTROL, videoModelLabel } from "@/lib/studio";

function State() {
  const { genjutsuEnabled, genjutsuServers, motionEnabled, motionModels } = useStudio();
  return <output data-testid="state">{JSON.stringify({ genjutsuEnabled, genjutsuServers, motionEnabled, motionModels })}</output>;
}

function setup() {
  render(<StudioProvider><ToolMaintenanceControls /><State /></StudioProvider>);
}

describe("tool maintenance", () => {
  it("Genjutsu maintenance does not disable Motion Control", () => {
    setup();
    fireEvent.click(screen.getByRole("switch", { name: "Aktifkan atau matikan Genjutsu" }));
    expect(JSON.parse(screen.getByTestId("state").textContent!)).toMatchObject({ genjutsuEnabled: false, motionEnabled: true });
  });

  it("each Genjutsu server can be disabled on its own", () => {
    setup();
    fireEvent.click(screen.getByRole("switch", { name: "Aktifkan atau matikan Genjutsu · Server 2" }));
    expect(JSON.parse(screen.getByTestId("state").textContent!)).toMatchObject({ genjutsuEnabled: true, genjutsuServers: { 1: true, 2: false, 3: true } });
  });

  it("global Motion Control maintenance preserves individual model flags when reopened", () => {
    setup();
    const model = screen.getByRole("switch", { name: "Aktifkan atau matikan Kling 2.6 Standard" });
    fireEvent.click(model);
    const tool = screen.getByRole("switch", { name: "Aktifkan atau matikan Motion Control" });
    fireEvent.click(tool);
    expect(JSON.parse(screen.getByTestId("state").textContent!)).toMatchObject({ genjutsuEnabled: true, motionEnabled: false });
    fireEvent.click(tool);
    expect(model).toHaveAttribute("aria-checked", "false");
    expect(tool).toHaveAttribute("aria-checked", "true");
  });

  it.each(MOTION_CONTROL.models.map((model) => [model.id, videoModelLabel(model, "id")] as const))("%s can be disabled without disabling other models", (id, name) => {
    setup();
    fireEvent.click(screen.getByRole("switch", { name: `Aktifkan atau matikan ${name}` }));
    const state = JSON.parse(screen.getByTestId("state").textContent!);
    expect(state.motionModels[id]).toBe(false);
    expect(state.motionEnabled).toBe(true);
    for (const model of MOTION_CONTROL.models.filter((model) => model.id !== id)) expect(state.motionModels[model.id]).toBe(true);
  });
});