// ---------------------------------------------------------------------------
// flow.js - "Flow Mode" harmonic transitions (touch-first) + runtime X/Y
//
// Behaviour:
//   Flow Mode OFF (default): unchanged classic behaviour (tap = play chord).
//   Flow Mode ON : tap a chord plays it (existing toSeq.js listener) AND
//                  selects it, highlighting primary / secondary destinations
//                  and dimming unrelated cards. A fixed inspection bar shows
//                  the active degree, destinations and slash bass suggestions.
//   Turning Flow Mode OFF or pressing "Reset style" removes every flow class
//   and restores the normal look.
//
// The graph is in flowMap.js and is independent from the selected key; labels
// and notes are resolved at runtime through harmony.js / keyboard.js.
// ---------------------------------------------------------------------------

let flowModeOn = false;
let flowSelectedCard = null;
let flowSelectedNode = null;

const FLOW_MAJOR_SEMITONES = [0, 2, 4, 5, 7, 9, 11];
const FLOW_SLASH_CHORD_ALIASES = { im: 'i' };
const FLOW_CARD_SELECTOR = '.grid_chords1 .chords, .grid_chords2 .chords';
const FLOW_BASS_MIN_MIDI = 36; // C2, lowest key of the visual keyboard

// Active rule set: major keys use FLOW_MAP, minor keys use FLOW_MAP_MINOR
function flowGetMap() {
  return (typeof currentKey !== 'undefined' && currentKey.mode === 'minor')
    ? FLOW_MAP_MINOR
    : FLOW_MAP;
}

// Parse a Mugglin bass scale note: "1".."7" optionally preceded by b or #
// (e.g. minor-key slashes: 2, 4, 5, b3, b6, b7).
function flowParseBassToken(token) {
  const match = /^([#b]?)([1-7])$/.exec(String(token));
  if (!match) return null;
  const accidental = match[1] === 'b' ? -1 : (match[1] === '#' ? 1 : 0);
  return { degree: parseInt(match[2], 10), accidental: accidental };
}

// Spell the real bass note of the token for the given key, e.g. b3 -> Eb in C,
// b3 -> C in Am, b6 -> Ab in C, 3 -> E in C, b6 -> F in Am.
function flowSpellBassNote(key, token) {
  const parsed = flowParseBassToken(token);
  if (!parsed) return null;
  const targetPc = (((key.tonicPc + FLOW_MAJOR_SEMITONES[parsed.degree - 1] + parsed.accidental) % 12) + 12) % 12;
  const letter = (key.letter + parsed.degree - 1) % 7;
  const naturalPc = NATURAL_PCS[letter];
  let diff = (targetPc - naturalPc + 12) % 12;
  if (diff > 6) diff -= 12;

  if (diff === 0) return LETTER_NAMES[letter];
  if (diff === 1 || diff === -1) {
    const candidate = LETTER_NAMES[letter] + (diff > 0 ? '#' : 'b');
    if (candidate === 'E#' || candidate === 'B#' || candidate === 'Cb' || candidate === 'Fb') {
      return pcNoteName(targetPc, key.preferFlat);
    }
    return candidate;
  }
  return pcNoteName(targetPc, key.preferFlat);
}

function flowNodeForCardId(cardId) {
  const map = flowGetMap();
  for (const nodeKey in map) {
    if (map[nodeKey].cards.indexOf(cardId) !== -1) return nodeKey;
  }
  return null;
}

function flowCardForNode(nodeKey) {
  const node = flowGetMap()[nodeKey];
  if (!node) return null;
  for (let i = 0; i < node.cards.length; i++) {
    const el = document.getElementById(node.cards[i]);
    if (el) return el;
  }
  return null;
}

function flowCardElementsForNode(nodeKey) {
  const node = flowGetMap()[nodeKey];
  if (!node) return [];
  return node.cards
    .map(cardId => document.getElementById(cardId))
    .filter(el => el !== null);
}

// Chord info for a graph node, also when its card is not rendered in the UI
// (e.g. Secondary Dominants / Augmented / Diminished data kept in the graph
// after removing their right-column UI). Falls back to the harmony registry.
function flowNodeInfo(nodeKey) {
  const node = flowGetMap()[nodeKey];
  if (!node) return null;
  for (let i = 0; i < node.cards.length; i++) {
    const info = getChordInfoById(node.cards[i]);
    if (info) return info;
  }
  return null;
}

function flowClearCardStyles() {
  document.querySelectorAll(FLOW_CARD_SELECTOR).forEach(el => {
    el.classList.remove('flow-selected', 'flow-primary', 'flow-secondary', 'flow-dimmed');
  });
}

function flowPlayNotes(notes) {
  if (!notes || !notes.length) return;
  highlightChordNotes(notes);
  if (synthmode.classList.contains('activated')) {
    synth.triggerAttackRelease(notes, '4n');
  } else {
    sampler.triggerAttackRelease(notes, '4n');
  }
}

// Resolve "X/Y" (Mugglin notation: chord function X over scale degree Y in
// the bass) against the currently selected key.
function flowResolveSlash(slashString) {
  const parts = String(slashString).split('/');
  if (parts.length !== 2) return null;

  const rawChordToken = parts[0];
  const bassToken = parts[1];
  const chordNodeKey = FLOW_SLASH_CHORD_ALIASES[rawChordToken] || rawChordToken;

  const baseInfo = flowNodeInfo(chordNodeKey);
  if (!baseInfo) return null;

  // real bass note of the active key/mode, e.g. I/3 in C -> E, in D -> F#,
  // im/b3 in Cm -> Eb, in Am -> C
  const bassName = flowSpellBassNote(currentKey, bassToken);
  if (!bassName) return null;
  const bassPc = PC_BY_NAME[bassName];
  if (bassPc === undefined) return null;

  const chordMidis = baseInfo.notes.map(note => {
    const parsed = parseNote(note);
    return (parsed.octave + 1) * 12 + parsed.pc;
  });
  const lowestMidi = Math.min.apply(null, chordMidis);

  // place the alternate bass just below the chord voicing, inside the keyboard
  let bassMidi = lowestMidi - 1;
  while (((bassMidi % 12) + 12) % 12 !== bassPc) bassMidi--;
  while (bassMidi < FLOW_BASS_MIN_MIDI) bassMidi += 12;

  // raise chord tones that would sit below the alternate bass
  const upperNotes = chordMidis.map(midi => {
    let raised = midi;
    while (raised <= bassMidi) raised += 12;
    const octave = Math.floor(raised / 12) - 1;
    return pcNoteName(raised % 12, currentKey.preferFlat) + octave;
  });

  const bassOctave = Math.floor(bassMidi / 12) - 1;
  const bassNote = bassName + bassOctave;

  return {
    functionLabel: String(slashString),
    chordLabel: baseInfo.label,
    bassName: bassName,
    label: baseInfo.label + '/' + bassName,
    notes: [bassNote].concat(upperNotes)
  };
}

function flowMakeChip(romanText, chordText, className, onClick) {
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'flow-chip ' + className;

  const roman = document.createElement('span');
  roman.className = 'flow-chip-roman';
  roman.textContent = romanText;

  const chord = document.createElement('span');
  chord.className = 'flow-chip-chord';
  chord.textContent = chordText;

  chip.appendChild(roman);
  chip.appendChild(chord);
  chip.addEventListener('click', onClick);
  return chip;
}

function flowMakeEmptyPlaceholder(text) {
  const empty = document.createElement('span');
  empty.className = 'flow-empty';
  empty.textContent = text;
  return empty;
}

function flowRenderBar() {
  const primaryEl = document.getElementById('flow-primary');
  const secondaryEl = document.getElementById('flow-secondary');
  const slashEl = document.getElementById('flow-slash');
  if (!primaryEl || !secondaryEl || !slashEl) return;

  primaryEl.innerHTML = '';
  secondaryEl.innerHTML = '';
  slashEl.innerHTML = '';

  if (!flowSelectedCard) {
    primaryEl.appendChild(flowMakeEmptyPlaceholder('Tap a chord'));
    secondaryEl.appendChild(flowMakeEmptyPlaceholder('—'));
    slashEl.appendChild(flowMakeEmptyPlaceholder('—'));
    return;
  }

  const node = flowSelectedNode ? flowGetMap()[flowSelectedNode] : null;
  if (!node) {
    primaryEl.appendChild(flowMakeEmptyPlaceholder('No transitions defined'));
    secondaryEl.appendChild(flowMakeEmptyPlaceholder('—'));
    slashEl.appendChild(flowMakeEmptyPlaceholder('—'));
    return;
  }

  const addDestinationChip = (destKey, className, container) => {
    const destInfo = flowNodeInfo(destKey);
    const chip = flowMakeChip(destKey, destInfo ? destInfo.label : '—', className, () => {
      const cardEl = flowCardForNode(destKey);
      if (cardEl) {
        flowSelectCard(cardEl);
        const info = getChordInfoById(cardEl.id);
        if (info) flowPlayNotes(info.notes);
      } else if (destInfo) {
        // graph-only chord (card UI removed): still play it from the registry
        flowPlayNotes(destInfo.notes);
      }
    });
    container.appendChild(chip);
  };

  (node.primary || []).forEach(destKey => addDestinationChip(destKey, 'flow-chip-primary', primaryEl));
  (node.secondary || []).forEach(destKey => addDestinationChip(destKey, 'flow-chip-secondary', secondaryEl));

  (node.slashSuggestions || []).forEach(slashString => {
    const slash = flowResolveSlash(slashString);
    if (!slash) return;
    const chip = flowMakeChip(slash.functionLabel, slash.label, 'flow-chip-slash', () => {
      flowPlayNotes(slash.notes);
    });
    slashEl.appendChild(chip);
  });

  if (!primaryEl.children.length) primaryEl.appendChild(flowMakeEmptyPlaceholder('—'));
  if (!secondaryEl.children.length) secondaryEl.appendChild(flowMakeEmptyPlaceholder('—'));
  if (!slashEl.children.length) slashEl.appendChild(flowMakeEmptyPlaceholder('—'));
}

function flowSelectCard(cardEl) {
  if (!cardEl) return;

  flowClearCardStyles();
  flowSelectedCard = cardEl;
  flowSelectedNode = flowNodeForCardId(cardEl.id);
  cardEl.classList.add('flow-selected');

  const node = flowSelectedNode ? flowGetMap()[flowSelectedNode] : null;
  if (node) {
    (node.primary || []).forEach(destKey => {
      flowCardElementsForNode(destKey).forEach(el => el.classList.add('flow-primary'));
    });
    (node.secondary || []).forEach(destKey => {
      flowCardElementsForNode(destKey).forEach(el => {
        if (!el.classList.contains('flow-primary')) el.classList.add('flow-secondary');
      });
    });
  }

  document.querySelectorAll(FLOW_CARD_SELECTOR).forEach(el => {
    if (!el.classList.contains('flow-selected') &&
        !el.classList.contains('flow-primary') &&
        !el.classList.contains('flow-secondary')) {
      el.classList.add('flow-dimmed');
    }
  });

  flowRenderBar();
}

function flowSetMode(enabled) {
  flowModeOn = !!enabled;
  document.body.classList.toggle('flow-on', flowModeOn);

  const toggle = document.getElementById('flowtoggle');
  if (toggle) toggle.setAttribute('aria-checked', flowModeOn ? 'true' : 'false');

  const bar = document.getElementById('flowbar');
  if (bar) bar.hidden = !flowModeOn;

  if (flowModeOn) {
    flowRenderBar();
  } else {
    flowClearCardStyles();
    flowSelectedCard = null;
    flowSelectedNode = null;
  }
}

function flowInit() {
  const toggle = document.getElementById('flowtoggle');
  if (toggle) {
    toggle.addEventListener('click', () => flowSetMode(!flowModeOn));
  }

  // keep the inspection bar labels aligned with the selected key
  const keySelect = document.getElementById('keyselect');
  if (keySelect) {
    keySelect.addEventListener('change', () => {
      if (!flowModeOn) return;
      // active rule set may switch between major and minor: recompute links
      if (flowSelectedCard) flowSelectCard(flowSelectedCard);
      else flowRenderBar();
    });
  }

  // In Flow Mode the existing grid click listener (toSeq.js) runs first and
  // plays + keyboard-highlights the chord; then we select it and show links.
  document.addEventListener('click', e => {
    if (!flowModeOn) return;
    const target = e.target;
    if (!target || typeof target.closest !== 'function') return;
    const card = target.closest('.grid_chords1 .chords, .grid_chords2 .chords');
    if (!card) return;
    flowSelectCard(card);
  });

  flowSetMode(false);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', flowInit);
  } else {
    flowInit();
  }
}
