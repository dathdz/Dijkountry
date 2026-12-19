# Dijkountry

Dijkountry is a geography game about connecting two countries in the fewest land border crossings. It also works as a route explorer. The entire application runs in the browser, with local geography, SVG flags, fonts and player records. A static HTTP server is enough to run it.

## Screenshots

![Dijkountry home page with the illustrated Germany to Vietnam globe](docs/screenshots/home.png)

| Play | Explore |
| --- | --- |
| [![A game from Vietnam to Germany](docs/screenshots/play.png)](docs/screenshots/play.png) | [![A shortest path from Portugal to Germany](docs/screenshots/explore.png)](docs/screenshots/explore.png) |

The browser tests can regenerate these screenshots from the running application.

## Main features

- **Play** picks a connected ordered pair with a minimum distance of 2–6 crossings. Easy offers a map and search. Hard hides the map until the player finishes or gives up, and offers name matches only after typing.
- **Move validation** rejects non-neighbors and revisits without charging a move. Undo removes the last country. Restart resets the same pair and timer. New Game draws another pair.
- **Results** compare the player's route with one shortest path. Both can be displayed on the map. Share Result copies text, with a selectable text fallback for browsers without clipboard access.
- **Explore** finds a shortest path for any two countries or lets the player build a route manually. Swap, reset, undo and a numbered timeline make alternatives easy to compare.
- **Statistics** track attempts, completions, perfect routes, average moves, fastest completion and the ten most recent games per difficulty. Expand a row to see the route. Clear statistics requires confirmation.
- **Accessibility** includes a keyboard-operated autocomplete, light and dark themes, reduced motion, visible focus, and map symbols for start, destination, current country and numbered intermediate stops.

### Controls

Type a country name, alias or ISO code. Use ↑ and ↓ to navigate matches, Enter to choose, and Escape to dismiss the menu. The map supports pointer selection, hover names, dragging, wheel zoom and pinch gestures. Focus the map with Tab, then use +, −, arrow keys or Home to zoom, pan or reset the view. Search is available for small territories and keyboard-only play.

## Technology stack

| Layer | Tools |
| --- | --- |
| UI | React 19, TypeScript, React Router, Tailwind CSS 4, Lucide |
| Geography | D3 Geo, D3 Zoom, D3 Selection, GeoJSON and SVG |
| Data preparation | Node.js, world-countries, world-atlas, topojson-client, flag-icons |
| Build and quality | Vite 7, Vitest 4, Playwright, ESLint, Prettier |

The npm override uses Rollup's official WebAssembly implementation. This supports the development machine's Windows Application Control policy, which blocked loading the native Rollup binary.

## Installation and local development

Use Node.js 24 with npm. The project was verified with Node 24.16 and npm 11.13. From the project directory, run the following commands.

```sh
npm ci
npm run dev
```

Open [the local site](http://localhost:5173/) or the URL printed by Vite. No API keys, database, login, or environment file are required. The generated geographic files are included in the repository.

## Project structure

```text
dijkountry/
├── docs/screenshots/         Browser captures
├── e2e/                      Playwright user journeys
├── public/
│   ├── data/                 World GeoJSON, downloadable country data and licenses
│   ├── flags/                Local SVG flags and license
│   └── logo.svg
├── scripts/build-data.mjs    Reproducible data preparation
├── src/
│   ├── algorithms/           Adjacency, BFS, challenge generation and scoring
│   ├── components/
│   │   ├── common/           Flags, search and illustrations
│   │   ├── game/             Route timeline, counts and result sharing
│   │   ├── layout/           Navigation, theme and instructions
│   │   └── map/              Orthographic globe and interactive world map
│   ├── data/countries.json   Playable country records
│   ├── hooks/                Atlas loading and challenge state
│   ├── pages/                Home, Play, Explore and Statistics
│   ├── services/             State transitions and persistence
│   ├── styles/               Theme, layout and responsive styles
│   ├── types/                Domain models and map contract
│   ├── utils/                Country search and map label positioning
│   ├── App.tsx
│   └── main.tsx
├── tests/                    Vitest suites
├── package.json
├── package-lock.json
├── playwright.config.ts
├── tsconfig.json
└── vite.config.ts
```

## How the graph and BFS work

Each country is a vertex. An undirected edge represents an accepted land border. Every edge costs exactly one move, so breadth-first search visits countries in order of increasing distance without a priority queue. The graph is built from country codes and adjacency lists. Geometry is used only for rendering and label placement.

1. Enqueue the start with distance zero.
2. For every unseen neighbor, record its parent and distance, then enqueue it. Marking on discovery prevents cycles from adding duplicate work.
3. On reaching the destination, follow parent links back to the start and reverse the list. An exhausted queue means there is no path. Two identical, known codes return a one-country path.
4. Validate a player's consecutive borders and lack of repeats, then compare the crossing count against the minimum. A different sequence with the same minimum earns a perfect score.

For a nonempty route with **N** countries, the number of moves is **N − 1** and the number of intermediate countries is **max(0, N − 2)**. Vietnam → China → Mongolia has three countries, two crossings and one intermediate country.

### Complexity

With **V** countries and **E** undirected borders, a single BFS takes **O(V + E) time** and **O(V) auxiliary space** for the queue, distances and parents. The adjacency sets themselves use O(V + E) storage. A cursor advances through the queue without shifting its contents.

Challenge generation runs one BFS per country on the first draw and caches eligible ordered pairs. This costs O(V × (V + E)) time and up to O(V²) pair storage once per page load. Later draws take O(1). Isolated vertices, disconnected pairs and one-crossing challenges are excluded.

## Geographical data sources and limitations

The bundled snapshot contains **197 playable countries**, **314 undirected borders** and **40 countries without an accepted neighbor**. Each record has a three-letter code, two-letter code, common name, aliases, flag, continent, neighbors and a label coordinate in longitude–latitude order.

| Asset | Source and license |
| --- | --- |
| Country names, codes, aliases, continents, coordinates and borders | [mledoze/countries](https://github.com/mledoze/countries) through `world-countries` 5.1.0. The adapted [country database](src/data/countries.json) is distributed under [ODbL 1.0](public/data/ODbL.txt). The same file is downloadable from the website footer. |
| Geography | [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) public domain Admin 0 shapes, distributed through [world-atlas](https://github.com/topojson/world-atlas/blob/master/README.md) 2.0.2. The [world-atlas license](public/data/world-atlas-LICENSE.txt) is included. Most features use 1:50m data. Tuvalu comes from the 1:10m file. |
| Flag images | [flag-icons](https://github.com/lipis/flag-icons) 7.9.0, [MIT](public/flags/LICENSE.txt). The app uses SVGs so flags also render on systems without emoji flags. |
| Type | Local [DM Sans](public/data/dm-sans-LICENSE.txt) and [Manrope](public/data/manrope-LICENSE.txt) via Fontsource, SIL Open Font License 1.1. |

### Geographic conventions

- The playable set follows the source's independent-country field plus Palestine, Taiwan and Kosovo. Kosovo uses the user-assigned code `XKX` mapped from the source's `UNK`. Other records use ISO 3166-1 alpha-3 codes. These choices serve gameplay and imply no position on disputed status.
- A country is one vertex including its detached parts. For example, Russia and Poland are adjacent through Kaliningrad, Spain and Morocco through Spanish enclaves, and the UK and Ireland through Northern Ireland. There is no separate cost for moving within one vertex. A graph path can therefore lack a continuous road connection.
- Dependencies outside the playable set do not create links for a parent country. French Guiana does not connect Brazil to France, Gibraltar does not link Spain to the UK, and Greenland does not link Canada to Denmark via [Hans Island](https://www.canada.ca/en/global-affairs/news/2022/06/boundary-dispute.html). Non-playable geometry appears as neutral background where available. Somaliland is grouped with Somalia and northern Cyprus with Cyprus for map selection.
- Shared river boundaries count. Sea crossings, ferries, flights and tunnel-only connections do not. The generator drops a one-way Sri Lanka–India entry across the [Palk Strait](https://science.nasa.gov/photojournal/sri-lanka-colored-height/) and excludes DR Congo–Tanzania across [Lake Tanganyika](https://www.fao.org/fishery/static/LTR/GEN.HTM). It rejects remaining asymmetric edges.
- Generalized outlines, territorial assignments and border lists reflect different source snapshots. Some small states need higher zoom or name search. Traversability, political restrictions, border closures, visas and road networks are outside the model. The product is a geography game, not a travel planner.

### Rebuilding the data

```sh
npm run data:build
npm test
```

The generator reads the installed packages, matches numeric ISO identifiers, groups polygons, adds aliases, calculates label points, writes local assets and verifies every playable country's geometry and symmetric adjacency. Tests check the presence of flags, alignment of map codes and containment of each marker. Review source updates and changed counts before releasing a new snapshot.

## Saved progress and statistics

`dijkountry.player.v1` holds the active mode, one challenge per mode and both sets of statistics in localStorage. `dijkountry.theme` holds the theme. The timer starts when a mode first opens or a new challenge begins. It measures wall-clock time across tab changes, mode changes and reloads, and freezes at completion or surrender.

Completed games, explicit surrenders and games replaced with New Game after at least one current move count as attempts. Restart resets the same attempt. Total moves and fastest time use completions only. Clearing statistics leaves current challenges and theme untouched. If storage is unavailable, the current session keeps records in memory until reload.

The storage adapter in `src/services/player.ts` isolates browser persistence from graph logic. An account-based implementation can replace it with a remote repository and synchronize validated results.

## Testing

```sh
npm test
npm run lint
npm run build
```

Vitest covers BFS, cycles, ties, disconnected regions, generation, border symmetry, geometries, route validation, state transitions, localStorage, search and marker layout. The build also type-checks the project.

For browser tests, install Chromium once and run Playwright. The test runner starts a local server if needed.

```sh
npx playwright install chromium
npm run test:e2e
```

With Chrome already installed, use the following PowerShell commands to test the production build and refresh documentation screenshots.

```powershell
npm run build
$env:PLAYWRIGHT_CHANNEL = 'chrome'
$env:E2E_PREVIEW = '1'
$env:SCREENSHOTS = '1'
npm run test:e2e
```

These tests cover both difficulty modes, automatic and custom exploration, keyboard and map input, result sharing, persistence, storage failure, statistics, theme changes and mobile layouts. The Play fixture supplies a known start and destination so a test can reproduce the same journey on every run.

## Deployment

### Vercel production

The [Dijkountry production site](https://dijkountry.vercel.app) is connected to `dathdz/Dijkountry` through the Vercel GitHub App. The production branch is `main`. Keep the app's access to this private repository enabled.

Push or merge into `main` to publish. Vercel uses Node.js 24 and installs dependencies with `npm ci`. [The Vercel configuration](vercel.json) then runs these checks in order.

1. `npm run lint` checks the code with ESLint.
2. `npm test` runs the Vitest suite. Playwright browser tests remain a separate local check.
3. `npm run build` checks TypeScript and builds the production site with Vite.

Any nonzero exit stops the sequence. The previous production site stays live until all three steps pass and Vercel publishes `dist/`. Other branches skip automatic deployments. Compare the SHA on the [Deployments page](https://vercel.com/ledat69dz-9308s-projects/dijkountry/deployments) with `git rev-parse origin/main` after fetching to confirm which revision is live.

### Local preview and other static hosts

```sh
npm run build
npm run preview
```

Upload the **contents of `dist/`** to a static HTTP host. For a managed static site, use `npm ci && npm run build` and publish `dist`. The relative Vite base and hash routes such as `#/play` and `#/explore` work in subdirectories without server rewrites. Serve the GeoJSON, flags, fonts and license files alongside the bundle. Use HTTPS for reliable clipboard access. Opening the HTML file directly from disk can block the local GeoJSON request.

## Future improvements

- Add daily seeded challenges, hints and a replay of the player's moves.
- Add an optional region-level graph to model physically disconnected territories.
- Offer localized names and UI translations.
- Add account sync and server-side route validation for shared leaderboards.
