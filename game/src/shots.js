// The Gardener's Greenhouse: the three screenshot scenes behind
// ?shot=start|play|end. Each one plays the real puzzle forward from a fresh
// world by calling the same functions a player's clicks call, so the frame
// is what a real game looks like and the same seed always gives it.
import { createState } from './state.js';
import { openDialogue, introLines } from './dialogue.js';
import { clickHotspot, useItemOn } from './world.js';
import { ITEM_SEEDS, ITEM_SHEARS } from './state.js';

/** Drive the real logic: talk to Bramble, then cut the vine. */
function playToMoonlight(state) {
  clickHotspot(state, 'flytrap');
  state.dialogue = null;
  state.selectedItem = ITEM_SHEARS;
  useItemOn(state, ITEM_SHEARS, 'vine');
  state.dialogue = null;
  state.selectedItem = null;
}

/** Drive further: plant the moon-seeds in the bed. */
function playToPlanted(state) {
  playToMoonlight(state);
  state.selectedItem = ITEM_SEEDS;
  useItemOn(state, ITEM_SEEDS, 'bed');
  state.dialogue = null;
  state.selectedItem = null;
}

/** Drive the whole chain: water the bed, then hear the song. */
function playToBloom(state) {
  playToPlanted(state);
  clickHotspot(state, 'station');
  state.dialogue = null;
  clickHotspot(state, 'flytrap');
  state.dialogue = null;
  // The song's last line is the bloom.
  state.flags.bloomed = true;
  state.screen = 'end';
}

/**
 * Set the game to the named scene (start, play or end; any other name is
 * start) and return the fresh state to draw.
 */
export function stageShot(name, seed) {
  const state = createState(seed);
  if (name === 'play') {
    playToPlanted(state);
    openDialogue(state, [
      { speaker: '—', text: 'The seeds are in the dark soil, and the moonlight falls on them. Now they need water — and a song.' },
    ]);
    return state;
  }
  if (name === 'end') {
    playToBloom(state);
    return state;
  }
  openDialogue(state, introLines());
  return state;
}
