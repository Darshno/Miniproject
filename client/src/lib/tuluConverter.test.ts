import { describe, expect, it } from "vitest";
import { containsKannadaUnicode, convertKannadaToPingara } from "./tuluConverter";

describe("Tulu Unicode and Pingara conversion", () => {
  it("converts Unicode vowels to Pingara glyph codes", () => {
    expect(convertKannadaToPingara("ಅಆ")).toBe("XAAXAa");
  });

  it("detects Kannada-script text while leaving Pingara text untouched", () => {
    expect(containsKannadaUnicode("ನಮಸ್ಕಾರ")).toBe(true);
    expect(containsKannadaUnicode("XAA")).toBe(false);
  });
});
