// The Gardener's Greenhouse: every line anyone says, and the little
// dialogue machine that hands them out one click at a time.
// Bramble the venus flytrap is the only one who talks, plus the narrator's
// captions. Bramble remembers: his lines change with the flags.

export const SPEAKER_NARRATOR = '—';
export const SPEAKER_BRAMBLE = 'Bramble';
export const SPEAKER_BOTANIST = 'Wren';

/** Open a fresh dialogue: a list of {speaker, text} lines, first one showing. */
export function openDialogue(state, lines) {
  state.dialogue = { lines, index: 0 };
  return state.dialogue;
}

/** The line on screen now, or null. */
export function currentLine(state) {
  if (!state.dialogue) return null;
  return state.dialogue.lines[state.dialogue.index] ?? null;
}

/**
 * Advance one line. Returns true while there is more to say, false when the
 * dialogue has run out (and clears it).
 */
export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return false;
  }
  return true;
}

/** The opening: what the player sees when the game first loads. */
export function introLines() {
  return [
    { speaker: SPEAKER_NARRATOR, text: 'Midnight in the old glasshouse. Tonight the Moonpetal must bloom — or never.' },
    { speaker: SPEAKER_BRAMBLE, text: 'Psst! You are late, Wren. Your mentor’s rarest flower opens once, tonight, and it is being stubborn.' },
    { speaker: SPEAKER_BOTANIST, text: 'I know, Bramble. Tell me what it needs and I will do it.' },
  ];
}

/** Bramble's hint, which changes as the puzzle moves and as he is treated. */
export function brambleLines(state) {
  const f = state.flags;
  if (f.bloomed) {
    return [{ speaker: SPEAKER_BRAMBLE, text: 'Look at it glow! I told you I could sing. (And I told you I was thirsty, too.)' }];
  }
  if (f.watered) {
    return [
      { speaker: SPEAKER_BRAMBLE, text: f.fedBramble
        ? 'You watered me first, and I have not forgotten. Now hush — here is the song.'
        : 'The seeds are wet and the moon is up. It only needs a song now… and I am the only singer here.' },
    ];
  }
  if (f.planted) {
    return [{ speaker: SPEAKER_BRAMBLE, text: 'Seeds in! Now water them at the station, quickly, before the moon moves on.' }];
  }
  if (f.vineCut) {
    return [{ speaker: SPEAKER_BRAMBLE, text: 'Moonlight! Oh, that feels better already. Plant the moon-seeds in the bed, Wren.' }];
  }
  if (f.talked) {
    return [{ speaker: SPEAKER_BRAMBLE, text: 'Moonlight and a song, that is all it wants. The vine eats the moonlight — and I am thirsty, if anyone is asking.' }];
  }
  return [
    { speaker: SPEAKER_BRAMBLE, text: 'It needs two things, gardener: moonlight, and a song.' },
    { speaker: SPEAKER_BRAMBLE, text: 'That vine has swallowed the moon-window whole. Cut it back and the moon can get in.' },
    { speaker: SPEAKER_BRAMBLE, text: 'Then plant your moon-seeds, water them, and I will sing. I am the only singer in this glasshouse… and I am thirsty.' },
  ];
}

/** What the seed cabinet says when the player opens it. */
export function cabinetLines() {
  return [
    { speaker: SPEAKER_NARRATOR, text: 'The seed cabinet: drawer after drawer of paper packets, each in your mentor’s neat hand.' },
    { speaker: SPEAKER_BOTANIST, text: 'Moon-seeds — already in my satchel. She labelled them herself, the night she planted the first Moonpetal.' },
  ];
}

/** What the vine says, before and after the shears. */
export function vineLines(state) {
  if (state.flags.vineCut) {
    return [{ speaker: SPEAKER_NARRATOR, text: 'The cut vine curls back from the glass. Moonlight pours through the moon-window in a pale river.' }];
  }
  return [{ speaker: SPEAKER_NARRATOR, text: 'A thick vine chokes the moon-window, leaf over leaf. Too tough to tear by hand — it needs something sharp.' }];
}

/** What the bed says at each stage of the planting. */
export function bedLines(state) {
  const f = state.flags;
  if (f.bloomed) return [{ speaker: SPEAKER_NARRATOR, text: 'The Moonpetal stands open and glowing, pale as moonlight itself.' }];
  if (f.watered) return [{ speaker: SPEAKER_NARRATOR, text: 'The soil is dark and damp. The seeds are waiting for a song.' }];
  if (f.planted) return [{ speaker: SPEAKER_NARRATOR, text: 'The moon-seeds rest in the dark soil, waiting for water.' }];
  if (f.vineCut) return [{ speaker: SPEAKER_NARRATOR, text: 'The bed is ready, and the moonlight falls on it now. It is waiting for the moon-seeds.' }];
  return [{ speaker: SPEAKER_NARRATOR, text: 'The Moonpetal’s bed: cold dark soil in the shadow of the vine. Nothing will grow here without moonlight.' }];
}

/** What the watering station says, before and after the planting. */
export function stationLines(state) {
  const f = state.flags;
  if (f.watered) return [{ speaker: SPEAKER_NARRATOR, text: 'The can is empty now, and the bed is watered. The rest is up to Bramble.' }];
  if (f.planted) return [{ speaker: SPEAKER_NARRATOR, text: 'You lift the copper can and water the bed, slow and even, the way your mentor taught you.' }];
  return [{ speaker: SPEAKER_NARRATOR, text: 'The copper watering can, full and waiting. Nothing to water yet — the bed is still bare.' }];
}

/** Bramble's song, and the bloom that follows it. */
export function songLines(state) {
  const f = state.flags;
  return [
    { speaker: SPEAKER_BRAMBLE, text: f.fedBramble
      ? 'For the gardener who remembered me… ♪ laaa, little moon, open, open ♪'
      : '♪ Laaa, little moon, open, open… ♪ (I would sing sweeter if someone had watered me.)' },
    { speaker: SPEAKER_NARRATOR, text: 'The glasshouse holds its breath. Then — light. The Moonpetal opens, petal by petal, glowing like a small moon of its own.' },
    { speaker: SPEAKER_BOTANIST, text: 'It bloomed. Oh — it bloomed! Thank you, Bramble. The greenhouse wakes!' },
  ];
}
