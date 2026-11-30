# Küchenuhr

Guess the decade a historical recipe was first printed in. Five recipes a day,
one hidden decade each: look at the dish and read the original wording, then
place it on a 1500–1919 timeline.

Live: https://schlaufuchs26.github.io/kuechenuhr/

## How it plays

- Five rounds a day, drawn from the accepted pool. Each shows a photo of the
  dish plus a short quote from the original text; the dish name and the year
  stay hidden. There is no ingredient list: the quote is the whole evidence.
- The archive is playable: `?day=YYYY-MM-DD` (or the date field) shows the five
  newest rounds accepted as of that day. A later acceptance never changes an
  earlier day.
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

## The pool

`src/game/pool.json` is the source of truth:

- `candidates`; proposed rounds that passed every gate and wait for a person.
- `accepted`; judged rounds the public game may draw, each with `acceptedAt`.
- `rejected`; every refusal, with its reason and, for a gate refusal, the
  gate's evidence.

`src/game/accepted.json` and `src/game/photoAssets.ts` are generated from the
accepted half by `bun scripts/nightly.ts assets`; the public bundle imports
only those, so candidates, gate results and refusals never ship.

A day plays the five newest accepted rounds as of its end. A candidate nobody
judged within three days drops out of the queue into `rejected` as expired.

## The nightly pipeline

The `daily-kuechenuhr-generate` cron proposes five rounds a night: a session
picks public-domain digitised editions, copies a verbatim quote and the imprint
line that names the edition year, generates one photo per dish, and runs the
vision check. The repo's own gates decide before a person sees anything:

```bash
bun scripts/nightly.ts propose --input /tmp/kuechenuhr-candidates.json
bun scripts/nightly.ts expire
bun scripts/nightly.ts status
```

- `quote-in-source`; the quote occurs in the fetched plain text of the cited
  edition (`textUrl`), after folding typography (curly quotes, the long s,
  ligatures, whitespace).
- `imprint-year`; the imprint line occurs in that same text and names the
  edition year, in digits or as a roman numeral.
- `no-self-date`; the quote names neither the year, the decade, its end nor a
  century word.
- `photo-clean`; the vision model's note starts with `CLEAN` (a plain surface,
  no lettering, no people, no modern appliance or packaged product, no period
  prop; a plain modern plate is fine) and the photo is in `photos/`.
- `shape`; the round carries every field, a kebab-case id, a decade on the
  grid, and prose long enough to be worth reading.

A refusal is written to `pool.json` with the failing gate and its evidence, and
its photo is removed. A quote shorter than 100 characters is refused as too
generic to prove the edition was read.

## Moderation

The moderation build is the same game, served by a local dev server; it is not
deployed. It shows the candidate's answer, source, imprint, every gate with its
evidence, and Accept/Reject beside the playable round.

```bash
bun run dev:moderate     # http://localhost:3000/moderate
```

Accept moves the round into `accepted` (stamped `acceptedAt`) and regenerates
`accepted.json` and `photoAssets.ts`; Reject records the chosen reason and an
optional note. Both write `pool.json` atomically, so a restart loses nothing
and git shows the history. Commit the pool and the generated files together.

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

The recipes are quoted from public-domain editions; every reveal links the scan
it came from (archive.org copies of the Project Gutenberg texts and of the
British Library scans). The Tudor print carries no date, so its card says
"about 1550" and the reveal explains the editor's argument. Ingredient arrival
dates in the reference card are rounded "about" dates, enough to rule centuries
out, not to date a dish exactly.

The photos in `photos/` were generated in one neutral documentary style: warm
light, plain modern plates, no text, no people, no period props, no dated
tableware. The picture must not date the dish, so nothing in it carries a
period. `src/game/photoAssets.ts` imports the accepted ones, which lets the
bundler emit them next to the bundle; the dev server serves the same files.

## Development

```bash
bun install
bun run dev            # public game, http://localhost:3000
bun run dev:moderate   # moderation build, http://localhost:3000/moderate
bun run nightly -- status
bun run assets         # regenerate accepted.json and photoAssets.ts
bun run checks         # format, tsc, biome, knip, bun test
bun run test:e2e       # Playwright against both dev servers
bun run build          # static bundle in dist/
```

Built on `schlaufuchs26/frontend-template`: Bun, TypeScript, React 19, Biome,
Knip, bun:test with happy-dom, Playwright.
