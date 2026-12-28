import { describe, expect, it } from "vitest";
import { CREDIT_PACKS, packPriceUsd, packCredits, packPricePerCredit, packSavingPct } from "@/lib/studio";

const row = (id: string) => {
  const p = CREDIT_PACKS.find((pack) => pack.id === id)!;
  return [p.name, p.priceIdr, p.baseCredits, p.bonus, packCredits(p), packSavingPct(p), packPricePerCredit(p).toFixed(2), p.best];
};

describe("top-up packs", () => {
  it("Starter: Rp 10.000 gives 1.000 credits", () => {
    expect(row("starter")).toEqual(["Starter", 10000, 1000, 0, 1000, 0, "10.00", false]);
  });
  it("Pro: Rp 25.000 gives 2.600 credits (+100 bonus, save 4%)", () => {
    expect(row("pro")).toEqual(["Pro", 25000, 2500, 100, 2600, 4, "9.62", false]);
  });
  it("Ultra: Rp 50.000 gives 5.300 credits (+300 bonus, save 6%) and is the best value", () => {
    expect(row("ultra")).toEqual(["Ultra", 50000, 5000, 300, 5300, 6, "9.43", true]);
  });
  it("Rp 100.000 gives 10.400 credits", () => {
    const p = CREDIT_PACKS.find((pack) => pack.priceIdr === 100000)!;
    expect(packCredits(p)).toBe(10400);
    expect(p.name.trim()).not.toBe("");
  });
  it("Binance prices are the rupiah price converted to US dollars", () => {
    expect(CREDIT_PACKS.map(packPriceUsd)).toEqual([0.54, 1.36, 2.71, 5.42]);
  });
});
