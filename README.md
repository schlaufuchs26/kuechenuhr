# Küchenuhr

Guess the decade a historical recipe was first printed in. Eight real recipes,
one hidden decade each: look at the dish and read the original wording, then
place it on a 1500–1919 timeline.

Live: https://schlaufuchs26.github.io/kuechenuhr/

## How it plays

- Eight rounds. Each shows a photo of the dish plus a short quote from the
  original text; the dish name and the year stay hidden. There is no
  ingredient list: the quote is the whole evidence.
- A slider runs from 1500 to 1919 in decades, and its readout is the decade it
  stands on. One click on "Guess" locks the decade in.
- The guess is paid by its distance: exact 1000, one decade off 850, two 650,
  three 450, four to five 200, six to ten 80, further nothing.
- A wrong guess never reveals the answer and never names a distance. It says
  only how the guess sits ("close", "a little too early", "much too late"),
  shows one hint, chosen by that direction (the evidence that the dish is
  later, or earlier, than the guess), costs 120 points and earns one second
  guess. A correct guess sees no hint at all. The reveal names the dish, the
  year, the edition, why the recipe can be dated, and the fact worth keeping.

## Two independent inference routes

Both are named in the game; the first one needs no specialist knowledge.

1. **Ingredient anachronisms.** The quote names the ingredients, and the
   collapsible cheat sheet lists when each of them reached European kitchens.
   Nobody in 1545 cooked with a tomato (Europe from about 1550), a potato
   (about 1570, on the plate much later) or baking powder (about 1850). Sugar
   in bulk only becomes ordinary once Caribbean plantations supply it (late
   17th century). Rye instead of wheat points at a war economy. Reading only
   the ingredients the quote names already rules out whole centuries.
2. **Text, technique and documented history.** Spelling and typography
   (Tudor "wyth", the long ſ until about 1800, "receipt" for recipe), units
   (pounds and gills vs. cups and teaspoons), equipment (a chafing dish of
   coals, a brick oven with no temperature), and the known
   firsts of food history: the first printed curry recipe in English (1747),
   the first American cookbook (1796), mock turtle as a bourgeois stand-in for
   a luxury import, the U.S. Food Administration's wheatless days (1918).

## Data

The eight recipes are quoted from public-domain editions; every reveal links
the scan it came from (archive.org copies of the Project Gutenberg texts and of
the British Library scans). The Tudor print carries no date, so its card says
"about 1550" and the reveal explains the editor's argument. Ingredient arrival
dates in the reference card are rounded "about" dates, enough to rule centuries
out, not to date a dish exactly.

The eight photos in `photos/` were generated in one neutral documentary style:
warm light, plain modern plates, no text, no people, no period props, no dated
tableware. The picture must not date the dish, so nothing in it carries a
period. `src/game/rounds.ts` imports them, which lets the bundler emit them
next to the bundle; the dev server serves the same files.

## Development

```bash
bun install
bun run dev        # http://localhost:3000
bun run checks     # format, tsc, biome, knip, bun test
bun run test:e2e   # Playwright against the dev server
bun run build      # static bundle in dist/
```

Built on `schlaufuchs26/frontend-template`: Bun, TypeScript, React 19, Biome,
Knip, bun:test with happy-dom, Playwright.
