// The Gardener's Greenhouse: the boot. Reads ?shot=start|play|end&seed=N,
// stages that scene through the real puzzle, then runs the game loop and
// paints every frame. For a staged shot it paints twice and raises
// window.__shotReady so a screenshot knows the frame is settled.
import { STAGE } from './config.js';
import { createState } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { introLines, openDialogue } from './dialogue.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = STAGE.width;
canvas.height = STAGE.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

let state;
if (shotName) {
  state = stageShot(shotName, seed);
} else {
  state = createState(seed);
  openDialogue(state, introLines());
}

attachInput(canvas, state);

const status = document.getElementById('status');
let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  state.time += dt;
  render(ctx, state);
  if (status) {
    const line = state.dialogue ? state.dialogue.lines[state.dialogue.index] : null;
    status.textContent = line ? `${line.speaker}: ${line.text}` : 'The Gardener’s Greenhouse';
  }
  requestAnimationFrame(frame);
}

if (shotName) {
  // A staged shot: paint twice so every glow and twinkle has settled, then
  // tell the screenshot runner the frame is ready.
  render(ctx, state);
  render(ctx, state);
  window.__shotReady = true;
}
requestAnimationFrame(frame);
