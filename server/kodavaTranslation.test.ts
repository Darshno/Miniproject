import { describe, expect, it, vi } from "vitest";
import {
  findClosestDictionaryEntry,
  translateKodava,
} from "./kodavaTranslation";

describe("translateKodava", () => {
  it("uses the model when it returns a translation", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(JSON.stringify({ translation: "model result" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    const findDictionaryEntry = vi.fn();

    const result = await translateKodava(
      "hello",
      { KODAVA_MODEL_API_URL: "https://model.example" },
      { fetch, findDictionaryEntry }
    );

    expect(result).toEqual({
      translation: "model result",
      source: "model",
      refined: false,
    });
    expect(findDictionaryEntry).not.toHaveBeenCalled();
  });

  it("accepts VITE_KODAVA_API_URL as a model URL alias", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(JSON.stringify({ translation: "model result" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    await translateKodava(
      "hello",
      { VITE_KODAVA_API_URL: "https://model.example/" },
      { fetch }
    );

    expect(fetch).toHaveBeenCalledWith(
      "https://model.example/api/translate",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("uses dictionary words when the model is offline and Gemini is not configured", async () => {
    const findDictionaryEntry = vi.fn(async (text: string) => {
      const entries: Record<string, string> = {
        hello: "namaskara",
        world: "loka",
      };
      return entries[text]
        ? { english: text, kodava: entries[text] }
        : undefined;
    });
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockRejectedValue(new Error("offline"));

    const result = await translateKodava(
      "hello, world!",
      { KODAVA_MODEL_API_URL: "https://offline.example" },
      { fetch, findDictionaryEntry }
    );

    expect(fetch).toHaveBeenCalledWith(
      "https://offline.example/api/translate",
      expect.objectContaining({ method: "POST" })
    );
    expect(result).toEqual({
      translation: "namaskara, loka!",
      source: "dictionary",
      refined: false,
    });
  });

  it("uses Gemini to refine a dictionary translation when configured", async () => {
    const findDictionaryEntry = vi.fn(async () => ({
      english: "hello",
      kodava: "namaskara",
    }));
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: "refined result" }] } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const result = await translateKodava(
      "hello",
      { GEMINI_API_KEY: "test-key" },
      { fetch, findDictionaryEntry }
    );

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/models/gemini-3.8-flash:generateContent"),
      expect.objectContaining({ method: "POST" })
    );
    expect(result).toEqual({
      translation: "refined result",
      source: "dictionary",
      refined: true,
    });
  });

  it("returns the dictionary translation when Gemini is temporarily unavailable", async () => {
    const findDictionaryEntry = vi.fn(async () => ({
      english: "hello",
      kodava: "namaskara",
    }));
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValue(new Response("Service unavailable", { status: 503 }));

    const result = await translateKodava(
      "hello",
      { GEMINI_API_KEY: "test-key" },
      { fetch, findDictionaryEntry }
    );

    expect(result).toEqual({
      translation: "namaskara",
      source: "dictionary",
      refined: false,
      refinementWarning:
        "Gemini refinement is temporarily unavailable; showing the dictionary translation.",
    });
  });

  it("chooses the closest spelling from MongoDB candidates", () => {
    expect(
      findClosestDictionaryEntry("helo", [
        { english: "heyyyy", kodava: "far" },
        { english: "hello", kodava: "namaskara" },
      ])
    ).toEqual({ english: "hello", kodava: "namaskara" });
  });
});
