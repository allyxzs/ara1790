# ARA 1790 — MoveBreak Arena

[![License: MIT](https://img.shields.io/badge/License-MIT-a3e635.svg)](LICENSE)

**English** · [Português](README.pt-BR.md) · [Español](README.es.md)

Move, play, repeat. A tiny arena for **sport, games and movement breaks** — part of the ARA 17xx *Sport, Game & Movement* family.

![ARA 1790 screenshot](assets/screenshot.svg)

![ARA 1790 animation](assets/animated.svg)

> The images above are SVG versions stored in this repository. PNG/GIF versions are generated locally with `python3 tools/generate_media.py` (see below).

## What it does

- **Movement break** — pick 1, 3 or 5 minutes and follow the animated mover through jumping jacks, squats, arm circles, marching, side steps and stretching, with rest blocks in between.
- **Reaction game** — targets pop up in the arena for 30 seconds. Faster hits and combos score more, and targets disappear quicker as the game goes on.
- **My progress** — movement minutes today/total, completed breaks, daily 10-minute goal and your game best, saved only in your browser.
- **Trilingual** — full interface in **English (default), Portuguese and Spanish**, with a language selector and your preference saved.
- **Local-first and private** — no account, no telemetry, nothing leaves your browser. Clear your data any time from the Progress tab.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
npm start
# open http://localhost:8000
```

On GitHub Pages: **Settings → Pages → branch `main`, folder `/ (root)`**, then open the site link GitHub shows.

## Tests

Real tests with Node's built-in runner, no dependencies:

```bash
npm test
```

13 tests cover the break planner, scoring, target placement/lifetime, goal progress, stats merging, and the i18n contract: every string exists, is non-empty, keeps the same placeholders and stays short enough for mobile in **all three languages**. A GitHub Actions workflow for the same suite is ready in `.github/workflows/ci.yml` in the project folder; it needs to be added through the GitHub web UI once, because the publishing integration cannot write workflow files.

## Generate PNG/GIF previews

```bash
pip install Pillow
python3 tools/generate_media.py
```

Creates `assets/screenshot.png` and `assets/animation.gif` locally.

## Structure

```
ara1790/
├── index.html              # page, tabs, arena
├── style.css               # night-arena identity + mover animations
├── app.js                  # UI wiring, timers, game loop
├── logic.js                # pure logic (tested in Node)
├── i18n.js                 # en / pt-BR / es strings
├── tests/                  # node:test suites (logic + i18n)
├── assets/                 # logo + SVG screenshot/animation
├── tools/generate_media.py # local PNG/GIF previews
└── .github/workflows/ci.yml
```

## Honest limits

- Progress lives in `localStorage`: clearing browser data erases it, and it does not sync between devices.
- The mover is a geometric CSS character, not a camera coach — it cannot check your form. Move within your comfort and stop if anything hurts.
- Reaction scoring uses your device's clock and tap speed, so bests are personal, not comparable across devices.

## License

MIT — see [LICENSE](LICENSE). Created by **roonn and Allyson**.
