// The Gardener's Greenhouse: all sound is made in code — a few tiny
// WebAudio blips, no audio files. Nothing plays until the player clicks,
// so the browser's autoplay rules are never in the way.
let context = null;

function audio() {
  if (context) return context;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  context = new AudioContext();
  return context;
}

/** One soft note: a sine tone that fades out. */
export function blip(frequency = 660, seconds = 0.09, volume = 0.05) {
  const ctx = audio();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

/** A click on a hotspot. */
export function clickSound() {
  blip(520, 0.06, 0.04);
}

/** A puzzle step done right. */
export function goodSound() {
  blip(660, 0.1, 0.05);
  setTimeout(() => blip(880, 0.14, 0.05), 90);
}

/** A wrong use: a low, dull note. */
export function wrongSound() {
  blip(220, 0.14, 0.05);
}

/** The bloom: a small rising arpeggio. */
export function bloomSound() {
  [523, 659, 784, 1047].forEach((freq, i) => {
    setTimeout(() => blip(freq, 0.3, 0.06), i * 130);
  });
}
