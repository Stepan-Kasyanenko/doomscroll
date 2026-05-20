# Doomscroll

A vertical short-form video feed in the browser — scroll through full-screen clips with snap scrolling, lazy playback, and paginated loading.

## Features

- **Shorts-style feed** — full-viewport videos with scroll snap
- **Lazy video playback** — videos connect and play only when mostly visible; disconnect when off-screen to save resources
- **Pagination** — load more clips when scrolling near the top or bottom; current page is stored in the URL (`?page=`)
- **Dark / light theme** — toggle in the top-right corner; preference saved in `localStorage`
- **Loading & error states** — fullscreen overlays while content loads or when the API fails

## Requirements

- [Node.js](https://nodejs.org/) (v18+ recommended) and npm
- A modern browser with ES modules support (Chrome, Firefox, Safari, Edge)

No backend is required. Video files are served as static assets from the `assets/` folder.

## Getting started

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

The app opens at [http://127.0.0.1:4020](http://127.0.0.1:4020). The server watches files under `src/` and reloads on change.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start [live-server](https://www.npmjs.com/package/live-server) on port `4020` |
| `npm run format` | Format the codebase with Prettier |
| `npm run format:check` | Check formatting without writing files |

## Project structure

```
doomscroll/
├── index.html          # Entry HTML
├── assets/             # Local video files and preview images
├── src/
│   ├── app.js          # App bootstrap
│   ├── app.css         # Global layout + theme import
│   ├── theme.css       # CSS variables (dark / light)
│   ├── features/
│   │   └── shorts/     # Feed UI, API service, styles
│   ├── common/         # Video player, loading, error, theme toggle
│   └── util/           # Theme, query params, dynamic CSS loading
└── package.json
```

## How it works

- **Stack:** vanilla JavaScript (ES modules), CSS, no bundler
- **Dev server:** `live-server` serves the project root; import paths map to files under `src/`
- **“API”:** `VideoApiService` mimics a paginated backend with a short delay; replace it with real HTTP calls when integrating a server

## Notes

- Theme is applied early via an inline script in `index.html` to avoid a flash of the wrong theme on reload
- Component styles (shorts, video player, overlays) are loaded dynamically with `LoadStyle` where needed, in addition to `src/app.css`
