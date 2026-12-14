# Ammar Adam

[ammaradam.com](https://ammaradam.com) — my personal site, told through a 3D airport inspired by *Spider-Man: Into the Spider-Verse*.

The homepage opens on my [short profile](https://ammaradam.com/short). Flip through the photos, expand a role or project, or tap the illustrated ticket to watch the intro and enter the airport. The Writing page is reserved for my own articles.

## The experience

- The original six-second film ends at the departures board. Skip it at any time or replay it with *Play intro*. With reduced motion, the ticket takes you straight to the board.
- The departures board has four gates. Choosing one opens that room and loads the 3D terminal.
- **Check-in:** five experiences, with animated luggage and a counter that changes with the story. Each entry has a brief introduction and a Details dialog.
- **Security:** four projects, including community work, presented through inspection trays and a changing display.
- In the concourse, drag horizontally to look around or open the photo album. Swipe, use the arrow keys or select a thumbnail to browse.
- **Gate:** scanning the boarding-pass barcode triggers a scan, ticket tear, and takeoff, then opens the résumé PDF in the same tab after two seconds.

Use Back and Next room to move between rooms. Select any experience or project by name, or scroll through the stories. The Departures board button returns to the four gates. Reduced motion uses stationary room views and opens the résumé immediately.

## Stack

Next.js 16 App Router, React 19, TypeScript 5, Three.js, Framer Motion 12, and Tailwind CSS 4. Hosted on Vercel.

The terminal uses real-time 3D geometry, an articulated traveler, painted materials, lighting, and a WebGL post-processing pass. The opening film ships in desktop, phone portrait, and phone landscape formats, with H.264 and capability-selected AV1 versions.

## Local development

Requires Node.js **20.9 or newer** and npm. On Windows, keep the checkout path short, such as `C:\dev\site`, to avoid Turbopack path-length problems.

```powershell
git clone https://github.com/ammar-adam/ammar-website.git C:\dev\site
cd C:\dev\site
npm install
npm run tw
npx next dev -p 3101
```

Open [localhost:3101](http://localhost:3101). On other platforms, clone into a directory of your choice and run the same npm commands.

Tailwind is compiled separately into `src/app/tw.generated.css`, which is gitignored. Run `npm run tw:watch` in another terminal while editing utility classes, or rerun `npm run tw` after changes. The convenience command `npm run dev` starts both watchers on Next.js's default port, 3000.

## Routes

| URL | Purpose |
| --- | --- |
| `/` | Redirect to the short profile |
| `/short` | Profile, experience, projects, résumé and links to the airport and writing |
| `/writing` | Writing page, currently marked “Coming soon” |
| `/airport` or `/airport#terminal` | Departures board |
| `/airport#top` | Opening film (departures board with reduced motion) |
| `/airport#experience` | Check-in / experience |
| `/airport#projects` | Security / projects |
| `/airport#people` | Concourse |
| `/airport#contact` | Gate and boarding pass |
| `/credits` | Artwork and photographic source credits |
| `/Ammar_Adam.pdf` | Résumé PDF |

Legacy routes redirect to the current experience; the complete mapping is in [next.config.ts](next.config.ts).

## Editing content

| File | Controls |
| --- | --- |
| [src/data/arrivals.ts](src/data/arrivals.ts) | Experience records, detail text, images, and company links |
| [src/data/departures.ts](src/data/departures.ts) | Projects and community work, screenshots, descriptions, and links |
| [src/data/filmCopy.ts](src/data/filmCopy.ts) | First-person intro captions and experience/project readouts |
| [src/data/site.ts](src/data/site.ts) | Shared social links and site configuration |
| [src/data/references.ts](src/data/references.ts) | Easter eggs, wall-art placement, labels, and exploration references |
| [src/data/loungeRoom.ts](src/data/loungeRoom.ts) | Personal photograph sources and captions |
| [src/components/sv/memorySequence.ts](src/components/sv/memorySequence.ts) | Concourse photograph selection and framing |
| [src/data/copy.ts](src/data/copy.ts) | Profile bio, airport clocks, roles, projects and film captions |
| [src/components/sv/ShortPortfolioContent.tsx](src/components/sv/ShortPortfolioContent.tsx) | Profile sections, ticket, ordering and number of featured entries |
| [src/app/short/PhotoStack.tsx](src/app/short/PhotoStack.tsx) | Profile snapshots and handwritten captions |
| [src/app/writing/page.tsx](src/app/writing/page.tsx) | Writing index, currently marked “Coming soon” |
| [src/components/sv/BoardingPass.tsx](src/components/sv/BoardingPass.tsx) | Boarding-pass content, scan timing, and résumé destination |

Images and other static assets live in `public/`. Replace [public/Ammar_Adam.pdf](public/Ammar_Adam.pdf) to update the résumé. The About me summaries are curated separately from the film captions; update both when changing biography or role descriptions.

## Scene and layout code

Most active airport code lives in [src/components/sv/](src/components/sv/):

- `SpiderVerse.tsx` coordinates the film, scroll timeline, chapter navigation, and overlays.
- `OpeningFilm.tsx` handles video selection, autoplay fallback, captions, and skipping.
- `TerminalWorld.tsx` manages rendering, touch gestures, loading, and the GPU budget.
- `film-terminal.ts` composes the world and camera path; `film-architecture.ts`, `film-checkin.ts`, and the other `film-*` modules build its rooms, props, and character.
- `film-materials.ts` and `terminal-post.ts` control the painted surfaces and final image treatment.
- `timeline.ts`, `mobile-scroll.ts`, and `MobileJourneyControls.tsx` define chapter timing and phone navigation.
- `TerminalStory.tsx` renders the readouts and Details dialogs.

The short profile and writing page share the layout in [src/app/short/](src/app/short/). The airport route renders `SpiderVerse.tsx`. Its gate menu lives in `DepartureDirectory.tsx` and the album in `ConcourseJournal.tsx`.

## Build and verification

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start -- -p 3101
```

`npm run build` automatically bakes the static terminal sets and compiles Tailwind before building Next.js. If you change the baked set definitions during development, run `npm run bake:sets` to regenerate `public/geometry/` and `src/data/terminalSets.generated.json`. This does not regenerate the opening film; the videos and posters in `public/film/` are separately recorded assets.

For visual checks on Windows, use Playwright with installed Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe` and the arguments `--use-angle=default --enable-gpu`. Do not use SwiftShader for visual or performance verification. Check desktop, portrait, and landscape views, including the intro handoff, native swipes, Details dialogs, and scan-to-PDF sequence. Chrome touch emulation does not replace testing on a physical iPhone in Safari.

Vercel deploys from `main`; pushing there publishes the site. Develop on a working branch and obtain the site owner's approval before pushing or merging to `main`.

## Artwork and credits

Source and provenance records are in [public/art/README.md](public/art/README.md), the adjacent provenance files, and the [credits page](https://ammaradam.com/credits). Earlier photographic environment plates are retained with attribution in [public/plates/PLATES.md](public/plates/PLATES.md). The terminal's personal photographs belong to Ammar.

Recent implementation and verification notes are in [REVISION_NOTES.md](REVISION_NOTES.md).
