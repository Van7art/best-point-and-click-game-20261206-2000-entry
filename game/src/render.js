// The Gardener's Greenhouse: every pixel on screen is painted here, in flat
// colours, on one 1280x720 canvas. No images, no fonts from the network:
// the scene, the botanist, Bramble, the hotspots, the dialogue shelf and the
// inventory strip are all drawn by these functions.
import { STAGE, SCENE, DIALOGUE_BOX, INVENTORY_BAR, HOTSPOTS, BOTANIST, PALETTE } from './config.js';
import { currentGoal, countSteps } from './state.js';
import { currentLine } from './dialogue.js';
import { slotRect } from './inventory.js';

const GOAL_STEPS = 5;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function label(ctx, text, x, y, size, color, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  lines.forEach((l, i) => {
    ctx.fillText(l, x, y + i * lineHeight);
  });
  return lines.length;
}

// ---- the glasshouse itself -----------------------------------------------

function drawNightSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE.bottom);
  g.addColorStop(0, PALETTE.nightDeep);
  g.addColorStop(1, PALETTE.night);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE.width, SCENE.bottom);
  // Stars, seeded so they never move between runs of the same seed.
  ctx.fillStyle = '#dfe9ef';
  for (const star of state.stars) {
    const twinkle = 0.5 + 0.5 * Math.sin(state.time * 1.4 + star.phase);
    ctx.globalAlpha = 0.35 + 0.55 * twinkle;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawGlassRoof(ctx) {
  // Arched panes across the top of the glasshouse.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  for (let i = 0; i <= 8; i += 1) {
    const x = (i * STAGE.width) / 8;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 92);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.lineTo(STAGE.width, 92);
  ctx.stroke();
  // The hanging sign with the game's name.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, 470, 8, 340, 46, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, 470, 8, 340, 46, 8);
  ctx.stroke();
  label(ctx, 'The Gardener’s Greenhouse', 640, 32, 22, PALETTE.cream);
}

function drawFloor(ctx) {
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(0, 520, STAGE.width, 32);
  ctx.fillStyle = '#5a4430';
  ctx.fillRect(0, 520, STAGE.width, 6);
  for (let i = 0; i < 16; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#54402c' : '#4a3626';
    ctx.fillRect(i * 80 + 2, 526, 76, 26);
  }
}

function drawMoonbeams(ctx, state) {
  if (!state.flags.vineCut) return;
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = PALETTE.moonGlow;
  ctx.beginPath();
  ctx.moveTo(1000, 90);
  ctx.lineTo(1224, 90);
  ctx.lineTo(1080, 540);
  ctx.lineTo(820, 540);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.1;
  ctx.beginPath();
  ctx.moveTo(920, 90);
  ctx.lineTo(1040, 90);
  ctx.lineTo(700, 540);
  ctx.lineTo(560, 540);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSpores(ctx, state) {
  ctx.fillStyle = '#cfe8d8';
  for (const spore of state.spores) {
    const drift = Math.sin(state.time * 0.5 + spore.phase) * 8;
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(state.time + spore.phase);
    ctx.beginPath();
    ctx.arc(spore.x + drift, spore.y, spore.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---- furniture and plants -------------------------------------------------

function drawCabinet(ctx) {
  const c = HOTSPOTS.cabinet;
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, c.x - 6, c.y - 10, c.width + 12, c.height + 16, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, c.x, c.y, c.width, c.height, 4);
  ctx.fill();
  // Six little drawers, each with a brass knob and a paper label.
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      const dx = c.x + 10 + col * 84;
      const dy = c.y + 12 + row * 74;
      ctx.fillStyle = '#7d5a38';
      roundRect(ctx, dx, dy, 74, 62, 4);
      ctx.fill();
      ctx.fillStyle = PALETTE.cream;
      ctx.fillRect(dx + 12, dy + 10, 50, 16);
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(dx + 37, dy + 44, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // A jar of cuttings on top.
  ctx.fillStyle = '#9fc4d4';
  roundRect(ctx, c.x + 52, c.y - 46, 44, 40, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.leaf;
  ctx.beginPath();
  ctx.moveTo(c.x + 74, c.y - 44);
  ctx.quadraticCurveTo(c.x + 60, c.y - 78, c.x + 66, c.y - 92);
  ctx.quadraticCurveTo(c.x + 82, c.y - 76, c.x + 88, c.y - 60);
  ctx.closePath();
  ctx.fill();
}

function drawStation(ctx, state) {
  const s = HOTSPOTS.station;
  // The barrel.
  ctx.fillStyle = PALETTE.woodDark;
  ellipse(ctx, s.x + 46, s.y + 118, 52, 14);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(s.x - 6, s.y + 30, 104, 92);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(s.x - 6, s.y + 56, 104, 6);
  ctx.fillRect(s.x - 6, s.y + 92, 104, 6);
  ellipse(ctx, s.x + 46, s.y + 30, 52, 12);
  ctx.fillStyle = '#2e4a58';
  ellipse(ctx, s.x + 46, s.y + 30, 44, 9);
  ctx.fill();
  // The copper can beside it.
  ctx.fillStyle = '#b07a3a';
  roundRect(ctx, s.x + 116, s.y + 62, 46, 58, 8);
  ctx.fill();
  ctx.strokeStyle = '#b07a3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(s.x + 116, s.y + 70);
  ctx.quadraticCurveTo(s.x + 96, s.y + 66, s.x + 98, s.y + 96);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s.x + 162, s.y + 78);
  ctx.quadraticCurveTo(s.x + 176, s.y + 70, s.x + 168, s.y + 58);
  ctx.stroke();
  ctx.fillStyle = '#7fb8c9';
  ctx.beginPath();
  ctx.arc(s.x + 168, s.y + 56, 5, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.watered) {
    ctx.fillStyle = '#7fb8c9';
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(s.x + 168, s.y + 72, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawBed(ctx, state) {
  const b = HOTSPOTS.bed;
  const f = state.flags;
  // The raised bed.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, b.x - 8, b.y + 8, b.width + 16, 116, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.soil;
  roundRect(ctx, b.x, b.y, b.width, 104, 6);
  ctx.fill();
  ctx.fillStyle = '#4a3423';
  for (let i = 0; i < 12; i += 1) {
    ctx.beginPath();
    ctx.arc(b.x + 20 + i * 24, b.y + 84, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // What grows there depends on the story.
  if (f.bloomed) {
    drawMoonpetal(ctx, b.x + b.width / 2, b.y + 30, 1.9, state);
  } else if (f.watered) {
    drawSprout(ctx, b.x + b.width / 2 - 40, b.y + 62, 1.15, true);
    drawSprout(ctx, b.x + b.width / 2 + 40, b.y + 62, 1.15, true);
    drawMoonpetal(ctx, b.x + b.width / 2, b.y + 44, 0.8, state);
  } else if (f.planted) {
    drawSprout(ctx, b.x + b.width / 2 - 40, b.y + 74, 0.8, false);
    drawSprout(ctx, b.x + b.width / 2 + 40, b.y + 74, 0.8, false);
  } else {
    // Bare soil, one sleepy closed bud at its heart.
    ctx.fillStyle = PALETTE.leafDark;
    ctx.beginPath();
    ctx.ellipse(b.x + b.width / 2, b.y + 78, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSprout(ctx, x, y, scale, glowing) {
  ctx.strokeStyle = glowing ? '#8fd6a0' : PALETTE.leaf;
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y + 22 * scale);
  ctx.quadraticCurveTo(x - 4 * scale, y, x, y - 6 * scale);
  ctx.stroke();
  ctx.fillStyle = glowing ? '#8fd6a0' : PALETTE.leaf;
  ctx.beginPath();
  ctx.ellipse(x - 12 * scale, y - 2 * scale, 12 * scale, 5 * scale, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 12 * scale, y - 2 * scale, 12 * scale, 5 * scale, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

/** The Moonpetal itself: a pale flower that glows when it opens. */
function drawMoonpetal(ctx, x, y, scale, state) {
  const f = state.flags;
  const glow = f.bloomed ? 0.5 + 0.3 * Math.sin(state.time * 2) : 0.18;
  ctx.save();
  ctx.globalAlpha = glow;
  ctx.fillStyle = PALETTE.petalGlow;
  ctx.beginPath();
  ctx.arc(x, y, 58 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PALETTE.leaf;
  ctx.lineWidth = 5 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y + 60 * scale);
  ctx.quadraticCurveTo(x - 6 * scale, y + 20 * scale, x, y + 6 * scale);
  ctx.stroke();
  ctx.fillStyle = PALETTE.petal;
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * 16 * scale, y + Math.sin(a) * 16 * scale, 15 * scale, 9 * scale, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.moonGlow;
  ctx.beginPath();
  ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawWindow(ctx, state) {
  const w = HOTSPOTS.vine;
  // The arched moon-window.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(w.x, w.y + w.height);
  ctx.lineTo(w.x, w.y + 70);
  ctx.quadraticCurveTo(w.x + w.width / 2, w.y - 50, w.x + w.width, w.y + 70);
  ctx.lineTo(w.x + w.width, w.y + w.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0e1a24';
  ctx.beginPath();
  ctx.moveTo(w.x + 10, w.y + w.height - 6);
  ctx.lineTo(w.x + 10, w.y + 74);
  ctx.quadraticCurveTo(w.x + w.width / 2, w.y - 36, w.x + w.width - 10, w.y + 74);
  ctx.lineTo(w.x + w.width - 10, w.y + w.height - 6);
  ctx.closePath();
  ctx.fill();
  if (state.flags.vineCut) {
    // The moon, high and full, once the vine is gone.
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(w.x + w.width / 2, w.y + 74, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9cba6';
    ctx.beginPath();
    ctx.arc(w.x + w.width / 2 - 14, w.y + 62, 9, 0, Math.PI * 2);
    ctx.arc(w.x + w.width / 2 + 12, w.y + 86, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w.x + w.width / 2, w.y + 10);
    ctx.lineTo(w.x + w.width / 2, w.y + w.height - 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w.x + 10, w.y + 130);
    ctx.lineTo(w.x + w.width - 10, w.y + 130);
    ctx.stroke();
  } else {
    // The vine: a tangle of leaves choking the glass.
    ctx.strokeStyle = PALETTE.vine;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i += 1) {
      const y0 = w.y + 20 + i * 32;
      ctx.beginPath();
      ctx.moveTo(w.x + 8, y0);
      ctx.bezierCurveTo(w.x + 110, y0 - 26, w.x + 220, y0 + 26, w.x + w.width - 8, y0 - 8);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.leaf;
    for (let i = 0; i < 14; i += 1) {
      const lx = w.x + 24 + ((i * 67) % 300);
      const ly = w.y + 30 + ((i * 53) % 200);
      ctx.beginPath();
      ctx.ellipse(lx, ly, 20, 11, (i % 3) * 0.7 - 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.leafDark;
    for (let i = 0; i < 8; i += 1) {
      const lx = w.x + 50 + ((i * 97) % 260);
      const ly = w.y + 60 + ((i * 71) % 160);
      ctx.beginPath();
      ctx.ellipse(lx, ly, 14, 8, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawFlytrap(ctx, state) {
  const t = HOTSPOTS.flytrap;
  const f = state.flags;
  // The big terracotta pot.
  ctx.fillStyle = '#a85f3c';
  ctx.beginPath();
  ctx.moveTo(t.x + 60, t.y + 118);
  ctx.lineTo(t.x + 220, t.y + 118);
  ctx.lineTo(t.x + 206, t.y + 168);
  ctx.lineTo(t.x + 74, t.y + 168);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c47a52';
  ctx.fillRect(t.x + 52, t.y + 104, 176, 20);
  // Bramble: three stalks, two snapping jaws, one friendly face.
  const sway = Math.sin(state.time * 1.2) * 4;
  ctx.strokeStyle = PALETTE.leaf;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(t.x + 140, t.y + 110);
  ctx.quadraticCurveTo(t.x + 130 + sway, t.y + 60, t.x + 140 + sway, t.y + 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(t.x + 140, t.y + 110);
  ctx.quadraticCurveTo(t.x + 190, t.y + 70, t.x + 208, t.y + 40);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(t.x + 140, t.y + 110);
  ctx.quadraticCurveTo(t.x + 90, t.y + 70, t.x + 72, t.y + 40);
  ctx.stroke();
  // The face: two eyes on stalks and a toothy grin.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(t.x + 128 + sway, t.y + 12, 9, 0, Math.PI * 2);
  ctx.arc(t.x + 152 + sway, t.y + 12, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(t.x + 129 + sway, t.y + 13, 4, 0, Math.PI * 2);
  ctx.arc(t.x + 153 + sway, t.y + 13, 4, 0, Math.PI * 2);
  ctx.fill();
  // The open jaws, left and right.
  drawJaw(ctx, t.x + 66, t.y + 26, -1, state);
  drawJaw(ctx, t.x + 214, t.y + 26, 1, state);
  // A contented blush when he has been fed, music notes when he sings.
  if (f.fedBramble) {
    ctx.fillStyle = PALETTE.blush;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(t.x + 120 + sway, t.y + 30, 6, 0, Math.PI * 2);
    ctx.arc(t.x + 160 + sway, t.y + 30, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (f.sang) {
    label(ctx, '♪', t.x + 96, t.y - 18 + Math.sin(state.time * 3) * 4, 26, PALETTE.moonGlow);
    label(ctx, '♫', t.x + 190, t.y - 26 + Math.cos(state.time * 3) * 4, 22, PALETTE.moonGlow);
  }
}

function drawJaw(ctx, x, y, facing, state) {
  const open = 0.5 + 0.3 * Math.sin(state.time * 1.6 + x);
  ctx.fillStyle = '#57a05e';
  ctx.beginPath();
  ctx.ellipse(x, y, 26, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c65b6e';
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 18, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Teeth along the rim.
  ctx.fillStyle = '#f2e8d5';
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 10 - 3, y - 12 - open * 6);
    ctx.lineTo(x + i * 10 + 3, y - 12 - open * 6);
    ctx.lineTo(x + i * 10, y - 2);
    ctx.closePath();
    ctx.fill();
  }
  void facing;
}

/** Wren, the young botanist: apron, bun and boots, readable by silhouette. */
function drawBotanist(ctx, state) {
  const b = BOTANIST;
  const bob = Math.sin(state.time * 1.1) * 1.5;
  const x = b.x + b.width / 2;
  const top = b.y + bob;
  // Boots and skirt.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x - 16, top + 196, 12, 22);
  ctx.fillRect(x + 4, top + 196, 12, 22);
  ctx.fillStyle = PALETTE.dress;
  ctx.beginPath();
  ctx.moveTo(x - 26, top + 200);
  ctx.lineTo(x - 14, top + 108);
  ctx.lineTo(x + 14, top + 108);
  ctx.lineTo(x + 26, top + 200);
  ctx.closePath();
  ctx.fill();
  // The apron.
  ctx.fillStyle = PALETTE.apron;
  ctx.beginPath();
  ctx.moveTo(x - 16, top + 116);
  ctx.lineTo(x + 16, top + 116);
  ctx.lineTo(x + 20, top + 196);
  ctx.lineTo(x - 20, top + 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.apron;
  ctx.fillRect(x - 22, top + 112, 44, 10);
  // Arms: one resting, one holding a little trowel.
  ctx.strokeStyle = PALETTE.dress;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 12, top + 118);
  ctx.lineTo(x - 30, top + 158);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 12, top + 118);
  ctx.lineTo(x + 30, top + 152);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(x + 26, top + 148, 6, 18);
  // Head, bun and face.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, top + 84, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath();
  ctx.arc(x, top + 76, 21, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, top + 58, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(x + 7, top + 84, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b0707a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 8, top + 94, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // A soft shadow under her boots.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, x, top + 222, 40, 7);
}

// ---- hotspot markers, goal, dialogue, inventory ---------------------------

function drawHotspotMarkers(ctx, state) {
  for (const hotspot of Object.values(HOTSPOTS)) {
    const hovered = state.hovered === hotspot.id || state.focusedHotspot === hotspot.id;
    const cx = hotspot.x + hotspot.width / 2;
    const cy = hotspot.y + hotspot.height / 2;
    const pulse = 0.45 + 0.25 * Math.sin(state.time * 2 + hotspot.x);
    ctx.save();
    ctx.globalAlpha = hovered ? 0.95 : pulse;
    ctx.strokeStyle = hovered ? PALETTE.selected : '#ffe9a8';
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, hotspot.x - 4, hotspot.y - 4, hotspot.width + 8, hotspot.height + 8, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small brass dot at the top corner, so the hotspot reads at a glance.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(hotspot.x + 14, hotspot.y + 14, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Labels sit above the hotspot — except the cabinet, whose jar sits on
    // top of it, so its label stays below where the floor is clear.
    const labelY = hotspot.id === 'cabinet' ? hotspot.y + hotspot.height + 16 : hotspot.y - 14;
    label(ctx, hotspot.label, cx, labelY, 13, hovered ? PALETTE.selected : '#d8e6e2');
  }
}

function drawGoal(ctx, state) {
  const done = countSteps(state);
  ctx.fillStyle = 'rgba(16, 32, 42, 0.82)';
  roundRect(ctx, 24, 100, 620, 44, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  roundRect(ctx, 24, 100, 620, 44, 8);
  ctx.stroke();
  label(ctx, '✦  ' + currentGoal(state), 40, 123, 15, PALETTE.cream, 'left');
  // Progress pips inside the goal plaque, right end, clear of the scene.
  label(ctx, 'Bloom', 452, 123, 13, '#d8e6e2', 'right');
  for (let i = 0; i < GOAL_STEPS; i += 1) {
    ctx.fillStyle = i < done ? PALETTE.selected : '#33505c';
    ctx.beginPath();
    ctx.arc(620 - i * 26, 122, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(620 - i * 26, 122, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawDialogue(ctx, state) {
  const line = currentLine(state);
  const box = DIALOGUE_BOX;
  ctx.fillStyle = PALETTE.dialogue;
  roundRect(ctx, box.x, box.y, box.width, box.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.width, box.height, 10);
  ctx.stroke();
  if (!line) {
    ctx.fillStyle = '#8fa8ad';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Click a glowing hotspot — or an object in your satchel — to keep going.', box.x + 24, box.y + box.height / 2);
    return;
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(line.speaker, box.x + 24, box.y + 12);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, line.text, box.x + 24, box.y + 36, box.width - 120, 22);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', box.x + box.width - 18, box.y + box.height - 16);
}

/** The little painted icons inside the inventory slots. */
function drawSeedPacketIcon(ctx, x, y) {
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(x + 8, y + 10, 28, 26);
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 8, y + 10, 28, 26);
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 10);
  ctx.lineTo(x + 22, y + 24);
  ctx.lineTo(x + 36, y + 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.moonGlow;
  ctx.beginPath();
  ctx.arc(x + 22, y + 28, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawShearsIcon(ctx, x, y) {
  ctx.strokeStyle = '#d8dee2';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 32);
  ctx.lineTo(x + 32, y + 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 32, y + 32);
  ctx.lineTo(x + 12, y + 12);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(x + 12, y + 33, 5, 0, Math.PI * 2);
  ctx.arc(x + 32, y + 33, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.arc(x + 22, y + 22, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawInventory(ctx, state) {
  const bar = INVENTORY_BAR;
  ctx.fillStyle = PALETTE.bar;
  roundRect(ctx, bar.x, bar.y, bar.width, bar.height, 10);
  ctx.fill();
  ctx.strokeStyle = '#33505c';
  ctx.lineWidth = 1.5;
  roundRect(ctx, bar.x, bar.y, bar.width, bar.height, 10);
  ctx.stroke();
  state.inventory.forEach((item, i) => {
    const r = slotRect(i);
    const selected = state.selectedItem === item.id;
    ctx.fillStyle = selected ? '#3a5560' : PALETTE.slot;
    roundRect(ctx, r.x, r.y, r.width, r.height, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.selected : PALETTE.slotEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.width, r.height, 8);
    ctx.stroke();
    if (item.id === 'seeds') drawSeedPacketIcon(ctx, r.x, r.y);
    else drawShearsIcon(ctx, r.x, r.y);
    label(ctx, item.name, r.x + r.width + 10, r.y + r.height / 2, 14, selected ? PALETTE.selected : PALETTE.cream, 'left');
  });
  const held = state.selectedItem;
  const hint = held === 'seeds'
    ? 'Moon-seeds held — click the Moonpetal bed to plant them.'
    : held === 'shears'
      ? 'Shears held — click the vine on the moon-window to cut it.'
      : 'Click an object to pick it up, then click where to use it.';
  label(ctx, hint, bar.x + bar.width - 16, bar.y + bar.height / 2, 14, '#8fa8ad', 'right');
}

function drawFireflies(ctx, state) {
  if (!state.flags.bloomed) return;
  for (const fly of state.fireflies) {
    const glow = 0.4 + 0.6 * Math.abs(Math.sin(state.time * 1.5 + fly.phase));
    ctx.globalAlpha = glow;
    ctx.fillStyle = PALETTE.moonGlow;
    ctx.beginPath();
    ctx.arc(fly.x + Math.sin(state.time * 0.7 + fly.phase) * 14, fly.y + Math.cos(state.time * 0.9 + fly.phase) * 10, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawEndBanner(ctx, state) {
  if (state.screen !== 'end') return;
  ctx.fillStyle = 'rgba(10, 20, 28, 0.55)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  ctx.fillStyle = 'rgba(16, 32, 42, 0.94)';
  roundRect(ctx, 290, 140, 700, 170, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  roundRect(ctx, 290, 140, 700, 170, 14);
  ctx.stroke();
  label(ctx, '✦ The Moonpetal blooms! ✦', 640, 188, 34, PALETTE.moonGlow);
  label(ctx, 'Petal by petal it opens, glowing like a small moon —', 640, 238, 18, PALETTE.cream);
  label(ctx, 'and the whole greenhouse wakes with it.', 640, 266, 18, PALETTE.cream);
  label(ctx, 'Click anywhere to play again', 640, 298, 15, PALETTE.brass);
}

/** Paint one whole frame of the game. */
export function render(ctx, state) {
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);
  drawNightSky(ctx, state);
  drawGlassRoof(ctx);
  drawMoonbeams(ctx, state);
  drawCabinet(ctx);
  drawWindow(ctx, state);
  drawStation(ctx, state);
  drawBed(ctx, state);
  drawFlytrap(ctx, state);
  drawBotanist(ctx, state);
  drawFloor(ctx);
  drawSpores(ctx, state);
  drawFireflies(ctx, state);
  drawHotspotMarkers(ctx, state);
  drawGoal(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawEndBanner(ctx, state);
}
