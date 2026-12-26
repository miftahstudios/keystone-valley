# Keystone Valley

A gentle 3D game of gathering, craft and trade, and of restoring a valley's masjid. From Miftah Studios.

Play: https://miftahstudios.github.io/keystone-valley/

In playtest.

Plain files, no build step. Serve this folder with any web server and open it in a browser. It uses [three.js](https://threejs.org) (MIT licence, in `vendor/three`). The version is in `package.json`, and the game shows the same one under Credits.

## Tests

They need [Node.js](https://nodejs.org) 22 or newer, and nothing else: there is nothing to install.

| Command | What it does |
|---|---|
| `npm test` | Every test: the rules of the game, then six whole games from a new save to the end. About eight minutes |
| `npm run test:quick` | The same without the six whole games. About a minute |
| `npm start` | Serves the game at http://localhost:8420 |
| `node tests/touch.mjs` | With the game served: real clicks, keys and touches on the page. It needs Microsoft Edge |
| `node tests/ride.mjs` | With the game served: the opening, from the title to the first line of the game. It needs Microsoft Edge |

The newest report is [the audit fixes, the falcon and the action button](docs/LAUNCH-REPORT.md). What was measured and decided is in `docs`: the notes in `data` and in the tests name the report they come from, such as [what quests ask for](docs/QUESTS-REPORT.md), [hunting](docs/HUNTING-BRIEF.md), [the layout](docs/LAYOUT-AUDIT.md) and [the daily routines](docs/SCHEDULES.md).
