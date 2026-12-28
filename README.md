# Archie Saves Christmas

A small Christmas adventure for one player: seven chapters, one for each day from January 1 to 7. Front end only, no accounts, no server.

## Run it

    npm install
    npm run dev        # work on it
    npm test           # dates, storage, languages
    npm run build      # result in dist/

## Try out later days

- `?now=2027-01-03` pretends it is that day (UTC). With a time: `?now=2027-01-02T23:59:50`.
  Progress made this way is stored apart from the real progress.
- `?reset` forgets progress and settings.
- `VITE_PREVIEW_NOW=2027-01-07 npm run build` bakes a date into a build. Never publish that one.

## Where things are

| Path | What |
|---|---|
| `src/config/campaign.ts` | the campaign year |
| `src/i18n/` | all texts. `en.ts` also holds Moomin: `[[morning\|moomin]]` |
| `src/art/` | Archie, the watch hand, the mole referee and the backdrops, all drawn in SVG and animated in `art.css` |
| `src/chapters/` | one file per chapter. `chapters/index.ts` lists them |
| `src/lib/ice.ts` | the maps of the frozen pond in chapter 3. `npm test` checks that they can be solved |

A solved chapter can have a challenge without the story (listed in `CHALLENGES` in `chapters/index.ts`).

Moomin is English in which nice words become "moomin". Only mark words in a positive context.
"Бодрая утка" in the Russian greeting is an inside joke too, not a typo.
The petting hand must stay a left hand, so never mirror `LeftHand`.
The mole only appears for locked chapters, never in the story.

After the ponds of chapter 3 Archie runs home (`src/chapters/RunHome.tsx`, rules, speed and length in `src/lib/run.ts`). The easy run of the story cannot be lost; in the challenge the third bump ends it. `npm test` checks that every course has a way through.

The game of chapter 7 is a hockey shootout (`src/chapters/Hockey.tsx`, rules in `src/lib/hockey.ts`): five shooters per team, then in pairs until one team leads. Only a win ends the chapter. After every lost match Khimik gets a little slower. The jerseys are our own drawings, not the logos of the clubs.

## Publish

1. Push to the `main` branch of a GitHub repository.
2. In the repository: Settings > Pages > Source: **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` tests, builds and publishes. It also runs after each later push.

The site can be opened by anybody who has the address. Search engines are asked not to list it.
