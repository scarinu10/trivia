# Trivia Night

A local trivia host app built with React and Vite. Manage teams and rounds, score correct answers, show a live leaderboard, and spin a wheel to choose topics.

## Development

```sh
npm install
npm run dev
```

On Windows PowerShell, use `npm.cmd` if the execution policy blocks `npm.ps1`.

```sh
npm run build   # Production output in dist/
npm run preview # Serve the production build
npm run lint
npm test
```

## Views

| URL | Purpose |
| --- | --- |
| `/` | Admin dashboard: game settings, teams, and score resets |
| `/?view=scores` | Read-only round totals with a checkbox scoring overlay |
| `/?view=display` | Live audience leaderboard |
| `/?view=wheel` | Topic configuration, wheel spins, and selected topic history |

Dashboard buttons open each view in another tab. Each correct answer is worth 100 points. Unchecking removes those points. Reducing rounds or questions hides the corresponding answers; increasing the count restores them.

The topic wheel supports up to 40 spaces. Every space needs a topic before spinning. A spin lasts four seconds; the selected topic remains for ten more seconds, then moves to the list below. Reloading retains the pending selection and its deadline.

## Source layout

```text
src/
  app/                    View selection and URL navigation
  components/             Shared page header
  features/
    admin/                Settings and team management
    scoring/              Score page, table, checkbox matrix, and scoring rules
    leaderboard/          Audience leaderboard
    wheel/                Topic page, wheel drawing, and selection rules
  hooks/                  Saved game and wheel state; wheel timer lifecycle
  lib/                    Shared browser storage store and its tests
  styles/                 Global layout and controls
```

Feature CSS lives alongside its components. Scoring and wheel rules are plain JavaScript with Node tests. `App.jsx` only selects a page; each page reads the state it needs through a hook.

## Saved data

Data lives in this browser's localStorage:

- `trivia-night-v1`: event settings, teams, and checkbox answers.
- `trivia-topic-wheel-v1`: remaining topics, selected topic history, rotation, and pending selection.

The keys and data formats are retained from the original app. Game resets affect game data; wheel data is independent. Old manually entered scores are ignored; checkbox answers determine totals.

The storage store notifies components in the current tab and listens for updates from other tabs on the same origin. Receiving an update does not write it back to storage. Local edits read the latest saved state first. Simultaneous edits across tabs are not transactionally merged.

There is no backend or cross-device synchronization. Changing hostnames or ports gives the app a different browser storage area. Browser data is not included when pushing this repository to GitHub.

## Verification

`npm test` covers scoring, ties, saved checkbox compatibility, wheel landing angles and selection deadlines, and browser storage synchronization. For a browser smoke check, open all four views, add a team, mark an answer, confirm the leaderboard updates, and spin a populated wheel through its selection countdown.
