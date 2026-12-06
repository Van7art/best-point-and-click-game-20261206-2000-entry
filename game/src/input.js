// The Gardener's Greenhouse: mouse and keyboard, both answering at once.
// Hover changes the cursor and lights the hotspot; a click uses what is
// held, talks, or advances a line; keys do the same without a mouse.
import { STAGE, HOTSPOT_ORDER } from './config.js';
import { hotspotAt, clickHotspot, useItemOn, checkBloom, restart } from './world.js';
import { slotAt, clickSlot, selectedItem } from './inventory.js';
import { advanceDialogue } from './dialogue.js';
import { clickSound, goodSound, wrongSound, bloomSound } from './sound.js';

/** Translate a pointer event into stage coordinates (the canvas is 1280x720). */
export function eventPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
    y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
  };
}

/** Wire the canvas and the keyboard to one game state. */
export function attachInput(canvas, state) {
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = eventPoint(canvas, event);
    state.hovered = hotspotAt(x, y);
    canvas.style.cursor = state.hovered ? 'pointer' : state.selectedItem ? 'crosshair' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = eventPoint(canvas, event);
    handleClick(canvas, state, x, y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      handleAdvance(state);
      return;
    }
    if (event.key === 'Escape') {
      state.selectedItem = null;
      state.focusedHotspot = null;
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const current = state.focusedHotspot ? HOTSPOT_ORDER.indexOf(state.focusedHotspot) : -1;
      const next = HOTSPOT_ORDER[(current + 1) % HOTSPOT_ORDER.length];
      state.focusedHotspot = next;
      state.hovered = next;
      return;
    }
    if (event.key === '1' || event.key === '2') {
      const index = Number(event.key) - 1;
      if (state.inventory[index]) {
        clickSlot(state, index);
        clickSound();
      }
      return;
    }
    if (event.key.toLowerCase() === 'i') {
      const next = state.selectedItem === 'seeds' ? 'shears' : 'seeds';
      state.selectedItem = next;
      clickSound();
    }
  });
}

/** A click while a line is showing advances it; a click on the end screen restarts. */
export function handleAdvance(state) {
  if (state.screen === 'end') {
    restart(state);
    return;
  }
  if (state.dialogue) {
    advanceDialogue(state);
    checkBloom(state);
    if (state.flags.bloomed && state.screen === 'end') bloomSound();
    clickSound();
  }
}

function handleClick(canvas, state, x, y) {
  if (state.screen === 'end') {
    restart(state);
    clickSound();
    return;
  }
  // A line on screen eats the click first: it advances the dialogue.
  if (state.dialogue) {
    handleAdvance(state);
    return;
  }
  // The inventory strip: pick an object up or put it down.
  const slot = slotAt(state, x, y);
  if (slot >= 0) {
    clickSlot(state, slot);
    clickSound();
    return;
  }
  // A hotspot, with or without something held.
  const hotspotId = hotspotAt(x, y);
  if (!hotspotId) return;
  const held = selectedItem(state);
  if (held) {
    const result = useItemOn(state, held.id, hotspotId);
    if (result === 'used') {
      state.selectedItem = null;
      goodSound();
    } else if (result === 'wrong-item') {
      wrongSound();
    } else {
      clickSound();
    }
    return;
  }
  const result = clickHotspot(state, hotspotId);
  if (result === 'used' || result === 'water' || result === 'feed' || result === 'song') goodSound();
  else clickSound();
  if (result === 'song') {
    // The bloom follows once the song's last line is clicked through.
    void checkBloom(state);
  }
  void canvas;
}
