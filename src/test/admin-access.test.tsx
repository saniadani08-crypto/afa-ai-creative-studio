import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AdminPanel } from "@/components/studio/admin-panel";
import { StudioProvider } from "@/components/studio/store";
import { isAdmin } from "@/lib/studio";

describe("admin access", () => {
  it("only afatechsupport@gmail.com is the admin", () => {
    expect(isAdmin("afatechsupport@gmail.com")).toBe(true);
    expect(isAdmin("AfaTechSupport@Gmail.com")).toBe(true);
    expect(isAdmin("afatechsupport@gmail.com.evil.com")).toBe(false);
    expect(isAdmin("user@gmail.com")).toBe(false);
    expect(isAdmin(null)).toBe(false);
  });

  it("the admin sees the maintenance controls", () => {
    render(<StudioProvider initialUser={{ email: "afatechsupport@gmail.com" }}><AdminPanel /></StudioProvider>);
    expect(screen.getByRole("switch", { name: "Aktifkan atau matikan Genjutsu" })).toBeInTheDocument();
  });

  it.each([["a signed-in user", { email: "user@gmail.com" }], ["a visitor", null]] as const)("%s cannot reach the maintenance controls", (_who, user) => {
    render(<StudioProvider initialUser={user}><AdminPanel /></StudioProvider>);
    expect(screen.queryAllByRole("switch")).toHaveLength(0);
    expect(screen.getByText("Khusus admin")).toBeInTheDocument();
  });
});
