// The Gardener's Greenhouse: the puzzle itself — what a click on each
// hotspot does, what each inventory item does there, and the order the
// story demands. No combining everything with everything: each step follows
// from what Bramble told you.
import { HOTSPOTS } from './config.js';
import { ITEM_SEEDS, ITEM_SHEARS, resetState } from './state.js';
import { countSteps } from './state.js';
import {
  openDialogue, advanceDialogue,
  brambleLines, cabinetLines, vineLines, bedLines, stationLines, songLines,
} from './dialogue.js';

export const NO_USE = 'no-use';

/** Which hotspot sits under a point, or null. */
export function hotspotAt(x, y) {
  for (const hotspot of Object.values(HOTSPOTS)) {
    if (x >= hotspot.x && x <= hotspot.x + hotspot.width && y >= hotspot.y && y <= hotspot.y + hotspot.height) {
      return hotspot.id;
    }
  }
  return null;
}

/**
 * Use the held inventory item on a hotspot. Returns a short result string
 * the input layer can blip on: 'used', 'wrong-item', or 'no-use'.
 */
export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  if (hotspotId === 'vine' && itemId === ITEM_SHEARS) {
    if (f.vineCut) {
      openDialogue(state, vineLines(state));
      return 'no-use';
    }
    f.vineCut = true;
    countSteps(state);
    openDialogue(state, [
      { speaker: '—', text: 'Snip, snip — the shears bite through the vine, and it falls away in curls. Moonlight pours through the glass.' },
    ]);
    return 'used';
  }
  if (hotspotId === 'bed' && itemId === ITEM_SEEDS) {
    if (f.bloomed) {
      openDialogue(state, bedLines(state));
      return 'no-use';
    }
    if (f.planted) {
      openDialogue(state, [{ speaker: '—', text: 'The seeds are already in the soil. They need water now, not more seeds.' }]);
      return 'no-use';
    }
    if (!f.vineCut) {
      openDialogue(state, [{ speaker: '—', text: 'The bed lies in cold shadow. Moon-seeds will not wake without moonlight — cut the vine first.' }]);
      return 'wrong-item';
    }
    f.planted = true;
    countSteps(state);
    openDialogue(state, [
      { speaker: '—', text: 'You press the moon-seeds into the dark soil, one by one, and smooth the earth over them.' },
    ]);
    return 'used';
  }
  // Anything else: the item does not belong here. Say why, briefly.
  const why = {
    cabinet: 'The cabinet wants hands, not tools — and the moon-seeds are already in your satchel.',
    station: 'The shears will not help the watering can, and the seeds belong in the bed.',
    bed: 'That will not help the bed. It needs moon-seeds, planted under moonlight.',
    vine: 'That will not cut the vine. Only the shears are sharp enough.',
    flytrap: 'Bramble eyes it warily. “Do not poke me with that,” he says.',
  }[hotspotId] ?? 'That does not work here.';
  openDialogue(state, [{ speaker: '—', text: why }]);
  return 'wrong-item';
}

/**
 * Click a hotspot with empty hands (or after using an item): talk, look,
 * water, or sing, following the story's order.
 */
export function clickHotspot(state, hotspotId) {
  const f = state.flags;
  if (state.dialogue) {
    // A line is still showing: a click on the scene finishes it first.
    advanceDialogue(state);
    return 'dialogue';
  }
  if (hotspotId === 'flytrap') {
    if (f.watered && !f.sang) {
      f.sang = true;
      countSteps(state);
      openDialogue(state, songLines(state));
      return 'song';
    }
    // Bramble's lines are chosen from the flags as they stand, before this
    // first talk is recorded — so the first talk gets the full telling.
    const lines = brambleLines(state);
    if (!f.talked) f.talked = true;
    countSteps(state);
    openDialogue(state, lines);
    return 'talk';
  }
  if (hotspotId === 'cabinet') {
    openDialogue(state, cabinetLines());
    return 'look';
  }
  if (hotspotId === 'vine') {
    if (!f.vineCut) {
      openDialogue(state, vineLines(state));
      return 'look';
    }
    openDialogue(state, vineLines(state));
    return 'look';
  }
  if (hotspotId === 'bed') {
    openDialogue(state, bedLines(state));
    return 'look';
  }
  if (hotspotId === 'station') {
    if (f.planted && !f.watered) {
      f.watered = true;
      countSteps(state);
      openDialogue(state, stationLines(state));
      return 'water';
    }
    if (!f.planted && !f.fedBramble) {
      // Kindness before the planting: Bramble remembers this.
      f.fedBramble = true;
      openDialogue(state, [
        { speaker: '—', text: 'You tip a little water into Bramble’s pot first. He sighs happily. “You remembered me,” he says. “I will remember that.”' },
      ]);
      return 'feed';
    }
    openDialogue(state, stationLines(state));
    return 'look';
  }
  return 'none';
}

/** After the song's last line, the Moonpetal blooms and the game ends. */
export function checkBloom(state) {
  if (state.flags.sang && !state.flags.bloomed && !state.dialogue) {
    state.flags.bloomed = true;
    state.screen = 'end';
    return true;
  }
  return false;
}

/** Start over from the beginning, keeping the same seed. */
export function restart(state) {
  resetState(state);
}
