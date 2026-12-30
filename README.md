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

Only solved days and challenges are saved. A day that was left halfway starts from its beginning.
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

The sugar balls of chapter 4 (`src/chapters/BallSort.tsx`, rules and sizes in `src/lib/tubes.ts`) are dealt at random, and only deals that the solver in the same file can sort are used. In the challenge the same solver runs when she has not touched anything for five seconds: if there is no way left, Archie looks very sad. The simple tubes have no dead ends. The gingerbread is always white, red and blue.

After the ponds of chapter 3 Archie runs home (`src/chapters/RunHome.tsx`, rules, speed and length in `src/lib/run.ts`). The easy run of the story cannot be lost; in the challenge the third bump ends it. `npm test` checks that every course has a way through.

After the bells of chapter 5 comes Jingle Bells on falling tiles (`src/chapters/MusicTiles.tsx`, song and speed in `src/lib/song.ts`). In the story the song waits for every note; in the challenge it is longer, gets faster, and the third miss ends it. The keys D, F, J and K (or 1 to 4) work too; computers show them on the bells.

In chapter 6 the lights need power (`src/chapters/Wiring.tsx`, rules in `src/lib/circuit.ts`): turn the wires until every lamp is connected to the socket. The wires grow from the socket and are turned at random afterwards, so there is always a way. A lamp shines as long as it has power, and the puzzle is solved when all of them do. The challenge has more wires.

The game of chapter 7 is a hockey shootout (`src/chapters/Hockey.tsx`, rules in `src/lib/hockey.ts`): five shooters per team, then in pairs until one team leads. Only a win ends the chapter. After every lost match Khimik gets a little slower. The jerseys are our own drawings, not the logos of the clubs.

The challenge of chapter 7 (`src/chapters/Practice.tsx`) is a joke: she practises against Archie, who catches every puck. She cannot score, so playing it to the end counts as mastered.

## Publish

1. Push to the `main` branch of a GitHub repository.
2. In the repository: Settings > Pages > Source: **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` tests, builds and publishes. It also runs after each later push.

The site can be opened by anybody who has the address. Search engines are asked not to list it.
