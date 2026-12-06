// The Gardener's Greenhouse: the whole game state in one plain object.
// Flags are the flytrap's memory: what the player did is what he remembers.
import { makeRng, scatter } from './rng.js';

export const ITEM_SEEDS = 'seeds';
export const ITEM_SHEARS = 'shears';

export function createState(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    // The story so far: talked to Bramble, cut the vine, planted, watered,
    // fed Bramble, and the bloom that ends the game.
    flags: {
      talked: false,
      vineCut: false,
      planted: false,
      watered: false,
      fedBramble: false,
      sang: false,
      bloomed: false,
    },
    // The two objects in the inventory strip, from the very first frame.
    inventory: [
      { id: ITEM_SEEDS, name: 'Moon-seed packet', blurb: 'Paper packet, moon-seeds inside.' },
      { id: ITEM_SHEARS, name: 'Pruning shears', blurb: 'Old brass shears, still sharp.' },
    ],
    selectedItem: null,
    // Dialogue on screen right now, or null when the scene is quiet.
    dialogue: null,
    // Which hotspot the mouse (or keyboard) is resting on.
    hovered: null,
    focusedHotspot: null,
    // End screen once the Moonpetal blooms.
    screen: 'play',
    // Decorative-but-deterministic life: stars, spores, fireflies.
    stars: scatter(rng, 46, 0, 0, 1280, 300),
    spores: scatter(rng, 26, 60, 120, 1160, 380),
    fireflies: scatter(rng, 18, 80, 120, 1120, 380),
    time: 0,
    // How many puzzle steps are done, for the little progress pips.
    stepsDone: 0,
  };
}

/** A fresh state for a new game, keeping the same seed. */
export function resetState(state) {
  const fresh = createState(state.seed);
  Object.keys(fresh).forEach((key) => { state[key] = fresh[key]; });
  return state;
}

/** The current goal, in one line, for the top of the screen. */
export function currentGoal(state) {
  const f = state.flags;
  if (f.bloomed) return 'The Moonpetal blooms — the greenhouse wakes.';
  if (f.watered) return 'Ask Bramble to sing for the Moonpetal.';
  if (f.planted) return 'Water the bed at the watering station.';
  if (f.vineCut) return 'Plant the moon-seeds in the bed.';
  if (f.talked) return 'Cut the vine off the moon-window.';
  return 'Talk to Bramble, the venus flytrap.';
}

/** Count the puzzle steps the player has finished. */
export function countSteps(state) {
  const f = state.flags;
  let done = 0;
  if (f.talked) done += 1;
  if (f.vineCut) done += 1;
  if (f.planted) done += 1;
  if (f.watered) done += 1;
  if (f.sang) done += 1;
  state.stepsDone = done;
  return done;
}
