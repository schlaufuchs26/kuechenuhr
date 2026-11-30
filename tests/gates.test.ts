import { describe, expect, test } from "bun:test";
import {
  gateImprintYear,
  gateNoSelfDate,
  gatePhotoClean,
  gateQuoteInSource,
  gateShape,
  normaliseText,
  romanNumeral,
} from "../src/game/gates";
import { makeCandidate, sourceText } from "./fixtures";

describe("normaliseText", () => {
  test("folds curly quotes, dashes, the long s and whitespace", () => {
    expect(
      normaliseText(
        "  the \u017Fame \u2018thing\u2019;\n\n  \u201Ctwice\u201D ",
      ),
    ).toBe("the same 'thing'; \"twice\"");
  });

  test("keeps case, so a quote still has to be copied as printed", () => {
    expect(normaliseText("TAKE")).toBe("TAKE");
  });
});

describe("gateShape", () => {
  test("passes a complete candidate", () => {
    expect(gateShape(makeCandidate()).ok).toBe(true);
  });

  test("names every missing field in one answer", () => {
    const result = gateShape(
      makeCandidate({
        id: "Not Kebab",
        decade: 1755,
        quote: "too short",
        why: "short",
      }),
    );
    expect(result.ok).toBe(false);
    expect(result.detail).toContain("kebab-case");
    expect(result.detail).toContain("1755");
    expect(result.detail).toContain("quote is shorter");
    expect(result.detail).toContain("why is shorter");
  });

  test("refuses a photo outside photos/", () => {
    expect(gateShape(makeCandidate({ photo: "round-1.jpg" })).ok).toBe(false);
  });

  test("accepts an undated print whose yearLabel starts with about", () => {
    expect(
      gateShape(
        makeCandidate({ decade: 1550, year: 1545, yearLabel: "about 1550" }),
      ).ok,
    ).toBe(true);
  });
});

describe("gateQuoteInSource", () => {
  test("finds the quote through typographic variation", () => {
    expect(
      gateQuoteInSource(
        "Take the 'best' fowls",
        "Take the \u2018be\u017Ft\u2019 fowls",
      ).ok,
    ).toBe(true);
  });

  test("refuses a quote that is not in the fetched text", () => {
    const result = gateQuoteInSource(
      makeCandidate().quote,
      "a different edition, with different words in it",
    );
    expect(result.ok).toBe(false);
    expect(result.detail).toContain("not found");
  });

  test("matches across a line break in the scan", () => {
    const quote = "Take two fowls or rabbits, cut them into small pieces";
    expect(gateQuoteInSource(quote, `x\n\n${quote}\ny`).ok).toBe(true);
  });
});

describe("gateImprintYear", () => {
  test("accepts the year in digits inside the imprint line", () => {
    const candidate = makeCandidate();
    expect(
      gateImprintYear(candidate.imprint, candidate.year, sourceText(candidate))
        .ok,
    ).toBe(true);
  });

  test("accepts a roman numeral, with or without points", () => {
    const text = "LONDON: Printed in the year M. DCC. XLVII.";
    expect(
      gateImprintYear("Printed in the year M. DCC. XLVII.", 1747, text).ok,
    ).toBe(true);
    expect(romanNumeral(1747)).toBe("MDCCXLVII");
  });

  test("refuses an imprint that occurs without naming the year", () => {
    const result = gateImprintYear(
      "LONDON: Printed for the Author.",
      1747,
      "LONDON: Printed for the Author.",
    );
    expect(result.ok).toBe(false);
    expect(result.detail).toContain("neither 1747");
  });

  test("refuses an imprint that is not in the fetched text", () => {
    expect(
      gateImprintYear(
        "Printed in Edinburgh, 1747.",
        1747,
        "Printed in London, 1747.",
      ).ok,
    ).toBe(false);
  });
});

describe("gateNoSelfDate", () => {
  test("passes a quote with no date", () => {
    expect(gateNoSelfDate(makeCandidate().quote, 1747, 1740).ok).toBe(true);
  });

  test("refuses the edition year, the decade, its end and a century word", () => {
    expect(gateNoSelfDate("Printed in 1747.", 1747, 1740).ok).toBe(false);
    expect(gateNoSelfDate("A dish of the 1740s.", 1747, 1740).ok).toBe(false);
    expect(gateNoSelfDate("A dish of 1749.", 1747, 1740).ok).toBe(false);
    expect(gateNoSelfDate("An 18th century dish.", 1747, 1740).ok).toBe(false);
    expect(gateNoSelfDate("An eighteenth century dish.", 1747, 1740).ok).toBe(
      false,
    );
  });
});

describe("gatePhotoClean", () => {
  test("passes a CLEAN vision note", () => {
    expect(gatePhotoClean("CLEAN: plain bowl, no text", true).ok).toBe(true);
  });

  test("fails a DIRTY note and keeps its words", () => {
    const result = gatePhotoClean("DIRTY: a modern fork and a caption", true);
    expect(result.ok).toBe(false);
    expect(result.detail).toContain("modern fork");
  });

  test("fails a missing photo even when the note says CLEAN", () => {
    expect(gatePhotoClean("CLEAN: plain bowl", false).ok).toBe(false);
  });

  test("fails a note without a verdict", () => {
    expect(gatePhotoClean("Looks fine to me", true).ok).toBe(false);
  });
});
