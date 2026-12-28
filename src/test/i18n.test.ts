import { describe, expect, it } from "vitest";
import { DICT, LANGS, translate, type Key } from "@/lib/i18n";
import { VIDEO_MODELS, expiry, RETENTION_MS } from "@/lib/studio";

const keys = Object.keys(DICT) as Key[];
const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");

describe("languages", () => {
  it("offers Indonesian, English, Malay, Arabic and Chinese", () => {
    expect([...LANGS]).toEqual(["id", "en", "ms", "ar", "zh"]);
  });
  it.each(LANGS)("%s has text for every key, with the same placeholders", (lang) => {
    for (const k of keys) {
      const text = translate(lang, k);
      expect(text.trim(), `${k} in ${lang}`).not.toBe("");
      expect(placeholders(text), `${k} in ${lang}`).toBe(placeholders(translate("id", k)));
    }
  });
  it("Arabic and Chinese text is actually translated", () => {
    expect(translate("ar", "login")).toMatch(/[\u0600-\u06FF]/);
    expect(translate("zh", "login")).toMatch(/[\u4E00-\u9FFF]/);
  });
  it("fills in numbers and names", () => {
    expect(translate("en", "n_credits", { n: 450 })).toBe("450 credits");
    expect(translate("ms", "seconds", { n: 45 })).toBe("45 saat");
  });
  it("every model has a description in every language", () => {
    for (const m of VIDEO_MODELS) for (const l of LANGS) expect(m.description[l].trim()).not.toBe("");
  });
  it("time left is reported as days, hours or expired", () => {
    expect(expiry(0, 1)).toEqual({ key: "exp_days", n: 2 });
    expect(expiry(0, RETENTION_MS - 5 * 3_600_000)).toEqual({ key: "exp_hours", n: 5 });
    expect(expiry(0, RETENTION_MS)).toEqual({ key: "exp_done", n: 0 });
  });
});
