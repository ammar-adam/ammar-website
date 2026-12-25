# Ammar Adam

[ammaradam.com](https://ammaradam.com) — my personal site, told through a 3D airport inspired by *Spider-Man: Into the Spider-Verse*.

The homepage opens on my short profile against the Toronto skyline. Hover over an experience or focus it with the keyboard for a photo preview. Select a role to see the photo and what I did there. Projects have their own two-column grid. Catch the paper plane at any point to enter the 3D airport. It slows down once per lap with an invitation to board. Keyboard focus and reduced motion keep the plane still and the invitation visible. The clocks show local time in Toronto, Dubai and Karachi. Writing has its own page, currently marked “Coming soon.”

## The experience

The first trip from the profile plays the original six-second film. Finishing or skipping the film brings you to check-in. Subsequent visits in the same tab and visitors using reduced motion go straight to check-in. Use *Play intro* inside the airport to watch it again.

From check-in, three presses of **Next** take you to **Projects**, **About me**, then **Contact** with the boarding pass. Tap a name on the bottom route to go straight there. A wheel gesture, vertical swipe or up/down arrow moves one room. Browsing the companies and projects inside a room is optional. In the café, open the photo album, drag to look around or select **Sports wall** to turn toward the prints. **Next** still leads straight to the gate.

- At **Experience**, choose any of the six roles at the check-in counter. The first shows my incoming role at BrokerPlus. The others open a Details dialog.
- At **Projects**, the security trays hold four projects and community activities. Pick one for its details or continue to the concourse.
- Drag horizontally in the first three rooms to look around. Double-click or press Escape to reset. At **About me**, open the photo album. Swipe, use the arrow keys or select a thumbnail to browse the photos.
- At **Boarding pass**, scan the barcode to trigger the ticket tear and takeoff. The résumé PDF opens in the same tab. With reduced motion, it opens immediately.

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
| `/` | Profile, experience, projects, résumé and links to the airport and writing |
| `/short` | Redirect older bookmarks to `/` |
| `/writing` | Writing page, currently marked “Coming soon” |
| `/airport` or `/airport#experience` | Enter the 3D terminal at check-in |
| `/airport#top` | Opening film, then check-in |
| `/airport#projects` | Projects at security |
| `/airport#people` | About me in the concourse |
| `/airport#contact` | Boarding pass at the gate |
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
| [src/components/sv/ShortPortfolioContent.tsx](src/components/sv/ShortPortfolioContent.tsx) | Profile sections, airport entry link and featured work and projects |
| [src/app/short/ExperienceList.tsx](src/app/short/ExperienceList.tsx) | Experience previews, photos and personal accounts of each role |
| [src/app/short/CityClocks.tsx](src/app/short/CityClocks.tsx) | Local clock display for Toronto, Dubai and Karachi |
| [src/app/writing/page.tsx](src/app/writing/page.tsx) | Writing index, currently marked “Coming soon” |
| [src/components/sv/BoardingPass.tsx](src/components/sv/BoardingPass.tsx) | Boarding-pass content, scan timing, and résumé destination |

Images and other static assets live in `public/`. Replace [public/Ammar_Adam.pdf](public/Ammar_Adam.pdf) to update the résumé. The About me summaries are curated separately from the film captions; update both when changing biography or role descriptions.

## Analytics

Vercel Web Analytics measures page views. [PostHog Capture](https://posthog.com/docs/api/capture) records selected interactions without loading a replay or autocapture script. Set `NEXT_PUBLIC_POSTHOG_KEY` to the **public project token** (`phc_…`) in Vercel's Production environment before building. US Cloud is the default. For EU Cloud also set `NEXT_PUBLIC_POSTHOG_HOST=https://eu.i.posthog.com`. Never use a personal API key. With no token, PostHog is off.

PostHog gets a random browser ID that rotates after 30 days. Private browsers with storage blocked use an in-memory ID. Distinct visitors are estimates. The site skips PostHog when Global Privacy Control or Do Not Track is enabled. It sends no profile details, full URLs or referrers.

### Interaction counts

Run this in PostHog’s SQL editor. Project opens are explicit selections. Hover previews and automatic selections are excluded. Outbound project links count separately. A résumé click measures opening the PDF, including a completed boarding pass scan. The browser does not report saving a copy.

```sql
SELECT event AS action, properties.project AS project, properties.surface AS source,
       properties.link AS destination, count(DISTINCT distinct_id) AS visitors, count() AS clicks
FROM events
WHERE timestamp >= now() - INTERVAL 30 DAY
  AND event IN ('paper_plane_clicked', 'project_opened', 'project_link_clicked', 'resume_clicked')
GROUP BY event, properties.project, properties.surface, properties.link
ORDER BY action, visitors DESC
```

### Airport drop-off

Each entry starts a visit, including direct links. This report groups visits by their last interactive stop after 30 minutes of inactivity. Anyone reaching Contact counts as a completion, even if they skipped a room or went back. It infers exits from the last event, so it also covers mobile tabs that close without a page exit event. For intro skips, break down `airport_intro_finished` by `outcome`.

```sql
SELECT source, result, count() AS visits
FROM (
    SELECT properties.airport_visit_id AS visit,
           if(countIf(properties.entry = 'paper_plane') > 0, 'Paper plane', 'Direct') AS source,
           multiIf(countIf(properties.stop = 'contact') > 0, 'Reached Contact',
                   countIf(event = 'airport_stop_reached') = 0, 'Before first stop',
                   argMaxIf(properties.stop, timestamp, event = 'airport_stop_reached')) AS result
    FROM events
    WHERE timestamp >= now() - INTERVAL 30 DAY AND properties.airport_visit_id IS NOT NULL
    GROUP BY visit
    HAVING countIf(event = 'airport_entered') > 0 AND max(timestamp) < now() - INTERVAL 30 MINUTE
)
GROUP BY source, result
ORDER BY source, visits DESC
```

To test with no real events, build locally with `NEXT_PUBLIC_POSTHOG_KEY=phc_local_intercept_only`, then run `node scripts/check-analytics.cjs` with Playwright and Chrome available. The test intercepts requests in the browser.

## Scene and layout code

Most active airport code lives in [src/components/sv/](src/components/sv/):

- `SpiderVerse.tsx` coordinates the film, camera moves, gestures and overlays.
- `OpeningFilm.tsx` handles video selection, autoplay fallback, captions, and skipping.
- `TerminalWorld.tsx` manages rendering, touch gestures, loading, and the GPU budget.
- `film-terminal.ts` composes the world and camera path; `film-architecture.ts`, `film-checkin.ts`, and the other `film-*` modules build its rooms, props, and character.
- `film-materials.ts` and `terminal-post.ts` control the painted surfaces and final image treatment.
- `timeline.ts` and `MobileJourneyControls.tsx` hold the room definitions and navigation.
- `TerminalStory.tsx` renders the readouts and Details dialogs.

The short profile and writing page share their skyline artwork and graffiti mural through [ProfileCanvas.tsx](src/app/short/ProfileCanvas.tsx). The airport route renders `SpiderVerse.tsx`, and the concourse album lives in `ConcourseJournal.tsx`.

## Build and verification

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start -- -p 3101
```

`npm run build` automatically bakes the static terminal sets and compiles Tailwind before building Next.js. If you change the baked set definitions during development, run `npm run bake:sets` to regenerate `public/geometry/` and `src/data/terminalSets.generated.json`. This does not regenerate the opening film; the videos and posters in `public/film/` are separately recorded assets. Browsers cache them for a year, so change `FILM_VERSION` in `OpeningFilm.tsx` whenever you replace one.

For visual checks on Windows, use Playwright with installed Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe` and the arguments `--use-angle=default --enable-gpu`. Do not use SwiftShader for visual or performance verification. Check desktop, portrait, and landscape views, including the intro handoff, native swipes, Details dialogs, and scan-to-PDF sequence. Chrome touch emulation does not replace testing on a physical iPhone in Safari.

Vercel deploys from `main`; pushing there publishes the site. Develop on a working branch and obtain the site owner's approval before pushing or merging to `main`.

## Artwork and credits

Source and provenance records are in [public/art/README.md](public/art/README.md), the adjacent provenance files, and the [credits page](https://ammaradam.com/credits). Earlier photographic environment plates are retained with attribution in [public/plates/PLATES.md](public/plates/PLATES.md). The terminal's personal photographs belong to Ammar.

Recent implementation and verification notes are in [REVISION_NOTES.md](REVISION_NOTES.md).
