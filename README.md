[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Van7art/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Van7art/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# The Gardener's Greenhouse

A complete original point-and-click game for the make.fun bounty
**best-point-and-click-game-20261206-2000** ($100, top 50 share the prize).

You are Wren, a young botanist in a foggy Victorian greenhouse. Tonight your
mentor's rarest plant, the Moonpetal, must bloom — or never. Bramble, a
talking venus flytrap, knows what it needs: moonlight and a song.

Talk to Bramble, cut the vine off the moon-window with your pruning shears,
plant the moon-seeds, water the bed — and mind Bramble: he remembers
whether you watered him first. Then ask him to sing, and watch the
Moonpetal bloom.

Referral code: `4e96xqxt`

## Run it

Serve `game/` with any static server and open it in a desktop browser:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080/
```

Or from the entry root, hand it in the way the grader does:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

- **Mouse:** hover a hotspot to see its label, click to use it. Click an
  object in the satchel (inventory strip) to pick it up, then click a
  hotspot to use it there. Click a dialogue line to read on.
- **Keyboard:** Tab cycles hotspots, Enter uses the focused one, 1/2 pick up
  the seed packet / shears, I swaps the held object, Space advances
  dialogue, Esc puts an object down.

## Files

- `game/index.html` + `game/src/*.js` — the game (vanilla JS, canvas 2D,
  all art drawn in code, no libraries, no network requests)
- `main.ts` — the hand-in program (Node 22 stdlib only)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — 3 real browser renders of the game
- `LICENSE` — MIT
