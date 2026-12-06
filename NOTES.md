# The Gardener's Greenhouse

A complete original point-and-click game for the make.fun bounty
**best-point-and-click-game-20261206-2000**. You are Wren, a young botanist
in a foggy Victorian greenhouse on the one night your mentor's rarest plant,
the Moonpetal, must bloom — or never. Bramble, a talking venus flytrap,
knows what it needs: moonlight and a song.

## What the game is

A single painted scene (1280×720 canvas, all art drawn in code, no images,
no network) with:

- **A character** — Wren the botanist, readable by silhouette (apron, bun,
  boots), standing in the glasshouse beside the bed.
- **Three hotspots that look usable, plus two puzzle targets** — the seed
  cabinet, the watering station, Bramble the flytrap, the Moonpetal bed,
  and the vine-choked moon-window. Every hotspot has a dashed glow ring, a
  brass dot and a label; hovering lights it up and changes the cursor.
- **A dialogue line** — Bramble talks, remembers, and changes his lines:
  he tells you the Moonpetal needs moonlight and a song, and he remembers
  whether you watered him first.
- **An inventory strip with two objects** — a moon-seed packet and pruning
  shears. Click an object to pick it up, then click a hotspot to use it.
- **A puzzle chain solved from the story, not by combining everything** —
  talk to Bramble, cut the vine with the shears to let the moonlight in,
  plant the moon-seeds, water the bed, and ask Bramble to sing. Feeding
  Bramble first changes his song.
- **An end scene** — the Moonpetal blooms, glowing, fireflies rise, and
  the greenhouse wakes. Click anywhere to play again.
- Mouse **and** keyboard play (Tab cycles hotspots, 1/2 pick up objects,
  I swaps the held object, Space/Enter advances dialogue, Esc puts an
  object down). Tiny WebAudio blips are generated in code; there are no
  audio files.

## Why it fits the bounty

It is a complete point-and-click game, shown in its own screenshots: a
painted scene with a character, three usable hotspots, a dialogue line, and
an inventory strip with two objects. The puzzles follow the story, the NPC
remembers what you did, and the art is entirely original — no copied names,
characters, art or music. The source is split into files with one clear job
each (`config`, `rng`, `state`, `dialogue`, `inventory`, `world`, `render`,
`input`, `sound`, `shots`, `main`), named for what they do.

## Gate checklist

- `game/` is plain static files (HTML + ES modules, vanilla JS, no
  libraries, no network requests, every reference inside `game/`).
- `game/index.html` is under 1 MiB; `game/` is far under 993 files / 48 MiB.
- `screenshots/` holds exactly 3 real browser renders of this game's own
  code: `1-start.jpg` (`?shot=start&seed=1`), `2-play.jpg`
  (`?shot=play&seed=1`), `3-end.jpg` (`?shot=end&seed=1`) — each a JPEG
  at 1280×720 and under 256 KiB.
- `main.ts` (Node 22 stdlib only) copies `game/` and `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with
  `buildDossier` from `vendor/makefun-game.ts` (the kit's copy, unchanged).
- `LICENSE` is MIT, with the SPDX identifier as its first line.
