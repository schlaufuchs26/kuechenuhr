import type { CandidateInput } from "../src/game/types";

/** A candidate that passes every gate, before a test changes one field. */
export function makeCandidate(
  overrides: Partial<CandidateInput> = {},
): CandidateInput {
  return {
    id: "test-pudding",
    dish: "Test pudding",
    decade: 1740,
    year: 1747,
    yearLabel: "1747",
    source: "Test Author, A Test Cookery Book (1747)",
    sourceUrl: "https://archive.org/details/test-cookery",
    textUrl: "https://archive.org/download/test-cookery/test-cookery_djvu.txt",
    imprint: "LONDON: Printed for the Author, 1747.",
    photo: "photos/round-1.jpg",
    quote:
      "Take two fowls or rabbits, cut them into small pieces, and stew them with coriander seeds and rice until the meat is enough and the sauce is thick.",
    why: "Coriander and rice without turmeric or chilli mark the English imitation of Indian cooking, made from a London spice cupboard in the middle of the eighteenth century.",
    learn:
      "The first curry printed in English was not yellow: turmeric arrived later, and the earliest recipes build the flavour from pepper, coriander and rice.",
    tooEarly:
      "Coriander and rice with no turmeric and no chilli place this dish after the spice trade reached London's shops.",
    tooLate:
      "The recipe still measures in spoons and cooks over an open fire, before the cooking school and its level cups arrived.",
    visionNote:
      "CLEAN: a plain bowl on a neutral table, no modern object, no lettering.",
    ...overrides,
  };
}

/** The fetched plain text a candidate's quote and imprint are cut from. */
export function sourceText(candidate: CandidateInput): string {
  return [
    "THE ART OF COOKERY.",
    "A TEST COOKERY BOOK.",
    candidate.imprint,
    "TO MAKE A CURREY.",
    candidate.quote,
    "FINIS.",
  ].join("\n\n");
}
