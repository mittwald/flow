import { createInstance } from "i18next";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/assertBrowserEnv", () => ({ isBrowser: true }));
vi.mock("@/index-browser", () => ({
  getConfig: () => Promise.resolve({ language: "de" }),
}));

const { remoteLanguageDetectorModule } =
  await import("@/integrations/i18next/modules/remoteLanguageDetectorModule");

describe("remoteLanguageDetectorModule", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sets the language from the ext bridge config", async () => {
    const i18n = createInstance().use(remoteLanguageDetectorModule());
    await i18n.init({ fallbackLng: "en" });

    expect(i18n.language).toBe("de");
  });

  it("logs no deprecation warning", async () => {
    vi.spyOn(console, "log").mockReturnValue(undefined);
    const warn = vi.spyOn(console, "warn").mockReturnValue(undefined);
    const i18n = createInstance().use(remoteLanguageDetectorModule());
    await i18n.init({ fallbackLng: "en", debug: true });

    expect(warn.mock.calls.flat().join("\n")).not.toContain("DEPRECATED");
  });
});
