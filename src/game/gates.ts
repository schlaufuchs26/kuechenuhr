import { isGridDecade } from "./engine";
import type { CandidateInput, GateResult } from "./types";

/** A quote shorter than this is too generic to prove the edition was read. */
const MIN_QUOTE_CHARS = 100;
/** Why/learn must carry an argument, not a label. */
const MIN_PROSE_CHARS = 80;
/** Each hint must say something about the dish. */
const MIN_HINT_CHARS = 60;

/**
 * Fold what OCR and typography vary into one form before a quote is matched
 * against the fetched text: curly quotes and dashes, the long s, ligatures,
 * non-breaking spaces, and any run of whitespace. Case stays significant,
 * because a quote copied from the text should match it.
 */
export function normaliseText(text: string): string {
  return text
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/\u017F/g, "s")
    .replace(/\u00C6/g, "AE")
    .replace(/\u00E6/g, "ae")
    .replace(/\u0152/g, "OE")
    .replace(/\u0153/g, "oe")
    .replace(/[\u00A0\u2007\u202F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const ROMAN: Array<[number, string]> = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

/** The imprint's year as a roman numeral, for editions printed that way. */
export function romanNumeral(value: number): string {
  let rest = value;
  let out = "";
  for (const [amount, letters] of ROMAN) {
    while (rest >= amount) {
      out += letters;
      rest -= amount;
    }
  }
  return out;
}

const CENTURY_WORDS = [
  "sixteenth",
  "seventeenth",
  "eighteenth",
  "nineteenth",
  "twentieth",
];

/**
 * The fields a nightly run must supply, and the rules the eight seeded rounds
 * follow. A malformed proposal is refused here, before any network call.
 */
export function gateShape(candidate: CandidateInput): GateResult {
  const problems: string[] = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(candidate.id)) {
    problems.push("id is not kebab-case");
  }
  if (!candidate.dish.trim()) problems.push("dish is empty");
  if (!isGridDecade(candidate.decade)) {
    problems.push(`decade ${candidate.decade} is not on the 1500-1910 grid`);
  }
  if (
    !candidate.yearLabel.startsWith("about") &&
    (candidate.year < candidate.decade || candidate.year > candidate.decade + 9)
  ) {
    problems.push(
      `year ${candidate.year} is outside the decade ${candidate.decade}`,
    );
  }
  if (!candidate.yearLabel.trim()) problems.push("yearLabel is empty");
  if (!candidate.sourceUrl.startsWith("https://")) {
    problems.push("sourceUrl is not https");
  }
  if (!candidate.textUrl.startsWith("https://")) {
    problems.push("textUrl is not https");
  }
  if (!candidate.source.trim()) problems.push("source is empty");
  if (!candidate.imprint.trim()) problems.push("imprint is empty");
  if (
    !candidate.photo.startsWith("photos/") ||
    !candidate.photo.endsWith(".jpg")
  ) {
    problems.push("photo is not a photos/*.jpg path");
  }
  if (candidate.quote.trim().length < MIN_QUOTE_CHARS) {
    problems.push(`quote is shorter than ${MIN_QUOTE_CHARS} chars`);
  }
  if (candidate.why.trim().length < MIN_PROSE_CHARS) {
    problems.push(`why is shorter than ${MIN_PROSE_CHARS} chars`);
  }
  if (candidate.learn.trim().length < MIN_PROSE_CHARS) {
    problems.push(`learn is shorter than ${MIN_PROSE_CHARS} chars`);
  }
  if (candidate.tooEarly.trim().length < MIN_HINT_CHARS) {
    problems.push(`tooEarly is shorter than ${MIN_HINT_CHARS} chars`);
  }
  if (candidate.tooLate.trim().length < MIN_HINT_CHARS) {
    problems.push(`tooLate is shorter than ${MIN_HINT_CHARS} chars`);
  }
  if (!candidate.visionNote.trim()) problems.push("visionNote is empty");
  return {
    name: "shape",
    ok: problems.length === 0,
    detail: problems.length === 0 ? "all fields present" : problems.join("; "),
  };
}

/** The quote must occur in the fetched text of the cited edition. */
export function gateQuoteInSource(quote: string, text: string): GateResult {
  const needle = normaliseText(quote);
  const haystack = normaliseText(text);
  const at = haystack.indexOf(needle);
  if (at >= 0) {
    return {
      name: "quote-in-source",
      ok: true,
      detail: `quote found at offset ${at} of ${haystack.length} fetched chars`,
    };
  }
  return {
    name: "quote-in-source",
    ok: false,
    detail: `quote not found in ${haystack.length} fetched chars; it starts "${needle.slice(0, 60)}"`,
  };
}

/**
 * The imprint line must occur in the same fetched text and name the edition
 * year, in digits or as a roman numeral (M.DCC.XLVII for 1747).
 */
export function gateImprintYear(
  imprint: string,
  year: number,
  text: string,
): GateResult {
  const needle = normaliseText(imprint);
  const haystack = normaliseText(text);
  if (haystack.indexOf(needle) < 0) {
    return {
      name: "imprint-year",
      ok: false,
      detail: `imprint not found in the fetched text: "${needle.slice(0, 80)}"`,
    };
  }
  const roman = romanNumeral(year);
  const compact = needle.toUpperCase().replace(/[.\s]/g, "");
  const named = needle.includes(String(year)) || compact.includes(roman);
  if (!named) {
    return {
      name: "imprint-year",
      ok: false,
      detail: `imprint carries neither ${year} nor ${roman}`,
    };
  }
  return {
    name: "imprint-year",
    ok: true,
    detail: `imprint names ${year} and occurs in the fetched text`,
  };
}

/**
 * A quote may not hand the answer to the player: no edition year, no decade,
 * no decade end, and no century word. The reveal is where the date lives.
 */
export function gateNoSelfDate(
  quote: string,
  year: number,
  decade: number,
): GateResult {
  const text = normaliseText(quote).toLowerCase();
  const forbidden = [String(year), String(decade), String(decade + 9)];
  const century = Math.floor(decade / 100) + 1;
  forbidden.push(`${century}th century`);
  const word = CENTURY_WORDS[century - 16];
  if (word) forbidden.push(`${word} century`);
  const hit = forbidden.find((entry) => text.includes(entry));
  if (hit) {
    return {
      name: "no-self-date",
      ok: false,
      detail: `quote names its own date: "${hit}"`,
    };
  }
  return {
    name: "no-self-date",
    ok: true,
    detail: "quote carries no year, decade or century",
  };
}

/**
 * The photo gate is the vision model's answer, not a second look: the run
 * asks for a CLEAN/DIRTY verdict and the note keeps the model's words. A note
 * without that prefix is a missing check, never a pass.
 */
export function gatePhotoClean(
  visionNote: string,
  photoExists: boolean,
): GateResult {
  const note = visionNote.trim();
  const upper = note.toUpperCase();
  if (!photoExists) {
    return {
      name: "photo-clean",
      ok: false,
      detail: "photo file is missing from photos/",
    };
  }
  if (upper.startsWith("CLEAN")) {
    return { name: "photo-clean", ok: true, detail: note };
  }
  if (upper.startsWith("DIRTY")) {
    return { name: "photo-clean", ok: false, detail: note };
  }
  return {
    name: "photo-clean",
    ok: false,
    detail: `vision answer has no CLEAN/DIRTY verdict: "${note.slice(0, 80)}"`,
  };
}
