// ---------------------------------------------------------------------------
// harmony.js - key (tonality) handling for Modal Interchange Chords
//
// Every chord of the page is described relative to the tonic of the selected
// key (scale degree + quality) together with a reference voicing written for
// C (see chords.js). Changing the key regenerates labels, note lists and the
// chord registry used by the audio engine and by the UI.
// ---------------------------------------------------------------------------

const KEYS = [
  // major keys (existing, unchanged)
  { name: 'C',   tonicPc: 0,  letter: 0, preferFlat: false, mode: 'major' },
  { name: 'Cm',  tonicPc: 0,  letter: 0, preferFlat: true,  mode: 'minor' },
  { name: 'Db',  tonicPc: 1,  letter: 1, preferFlat: true,  mode: 'major' },
  { name: 'C#m', tonicPc: 1,  letter: 0, preferFlat: false, mode: 'minor' },
  { name: 'D',   tonicPc: 2,  letter: 1, preferFlat: false, mode: 'major' },
  { name: 'Dm',  tonicPc: 2,  letter: 1, preferFlat: true,  mode: 'minor' },
  { name: 'Eb',  tonicPc: 3,  letter: 2, preferFlat: true,  mode: 'major' },
  { name: 'Ebm', tonicPc: 3,  letter: 2, preferFlat: true,  mode: 'minor' },
  { name: 'E',   tonicPc: 4,  letter: 2, preferFlat: false, mode: 'major' },
  { name: 'Em',  tonicPc: 4,  letter: 2, preferFlat: false, mode: 'minor' },
  { name: 'F',   tonicPc: 5,  letter: 3, preferFlat: true,  mode: 'major' },
  { name: 'Fm',  tonicPc: 5,  letter: 3, preferFlat: true,  mode: 'minor' },
  { name: 'F#',  tonicPc: 6,  letter: 3, preferFlat: false, mode: 'major' },
  { name: 'F#m', tonicPc: 6,  letter: 3, preferFlat: false, mode: 'minor' },
  { name: 'G',   tonicPc: 7,  letter: 4, preferFlat: false, mode: 'major' },
  { name: 'Gm',  tonicPc: 7,  letter: 4, preferFlat: true,  mode: 'minor' },
  { name: 'Ab',  tonicPc: 8,  letter: 5, preferFlat: true,  mode: 'major' },
  { name: 'G#m', tonicPc: 8,  letter: 4, preferFlat: false, mode: 'minor' },
  { name: 'A',   tonicPc: 9,  letter: 5, preferFlat: false, mode: 'major' },
  { name: 'Am',  tonicPc: 9,  letter: 5, preferFlat: false, mode: 'minor' },
  { name: 'Bb',  tonicPc: 10, letter: 6, preferFlat: true,  mode: 'major' },
  { name: 'Bbm', tonicPc: 10, letter: 6, preferFlat: true,  mode: 'minor' },
  { name: 'B',   tonicPc: 11, letter: 6, preferFlat: false, mode: 'major' },
  { name: 'Bm',  tonicPc: 11, letter: 6, preferFlat: false, mode: 'minor' }
];

const MODE_NAMES = ['Lydian', 'Ionian', 'Mixolydian', 'Dorian', 'Aeolian', 'Phrygian', 'Locrian'];
const LETTER_NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const NATURAL_PCS = [0, 2, 4, 5, 7, 9, 11];
const PC_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const PC_FLAT  = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const PC_BY_NAME = {
  'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5,
  'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11
};

// How each harmonic degree is spelled relative to the tonic:
// `step`  = letter steps above the tonic letter (0 = I, 1 = II, ...)
// `semis` = semitones above the tonic
const DEGREE_SPELLING = {
  'I':    { step: 0, semis: 0  },
  'bII':  { step: 1, semis: 1  },
  'II':   { step: 1, semis: 2  },
  'bIII': { step: 2, semis: 3  },
  'III':  { step: 2, semis: 4  },
  'IV':   { step: 3, semis: 5  },
  '#IV':  { step: 3, semis: 6  },
  'bV':   { step: 4, semis: 6  },
  'V':    { step: 4, semis: 7  },
  'bVI':  { step: 5, semis: 8  },
  'VI':   { step: 5, semis: 9  },
  'bVII': { step: 6, semis: 10 },
  'VII':  { step: 6, semis: 11 }
};

// All the chords shown on the page: the element id in index.html, the
// harmonic degree and quality, the label suffix and the C reference voicing.
const CHORD_DEFS = [
  // --- Modal interchange grid (upper left) --------------------------------
  { id: 'IM7',     degree: 'I',    suffix: 'Maj7', quality: 'maj7', voicing: CMaj7  },
  { id: 'I7',      degree: 'I',    suffix: '7',    quality: 'dom7', voicing: C7     },
  { id: 'im7',     degree: 'I',    suffix: 'min7', quality: 'min7', voicing: Cmin7  },
  { id: 'idim7',   degree: 'I',    suffix: 'm7b5', quality: 'm7b5', voicing: Cm7b5  },

  { id: 'II7',     degree: 'II',   suffix: '7',    quality: 'dom7', voicing: D7     },
  { id: 'iim7',    degree: 'II',   suffix: 'min7', quality: 'min7', voicing: Dmin7  },
  { id: 'iidim7',  degree: 'II',   suffix: 'm7b5', quality: 'm7b5', voicing: Dm7b5  },
  { id: 'bIIM7',   degree: 'bII',  suffix: 'Maj7', quality: 'maj7', voicing: DbMaj7 },

  { id: 'iiim7',   degree: 'III',  suffix: 'min7', quality: 'min7', voicing: Emin7  },
  { id: 'iiidim7', degree: 'III',  suffix: 'm7b5', quality: 'm7b5', voicing: Em7b5  },
  { id: 'bIIIM7',  degree: 'bIII', suffix: 'Maj7', quality: 'maj7', voicing: EbMaj7 },
  { id: 'bIII7',   degree: 'bIII', suffix: '7',    quality: 'dom7', voicing: Eb7    },
  { id: 'biiim7',  degree: 'bIII', suffix: 'min7', quality: 'min7', voicing: Ebmin7 },

  { id: 'sivdim7', degree: '#IV',  suffix: 'm7b5', quality: 'm7b5', voicing: Fsm7b5 },
  { id: 'IVM7',    degree: 'IV',   suffix: 'Maj7', quality: 'maj7', voicing: FMaj7  },
  { id: 'IV7',     degree: 'IV',   suffix: '7',    quality: 'dom7', voicing: F7     },
  { id: 'ivm7',    degree: 'IV',   suffix: 'min7', quality: 'min7', voicing: Fmin7  },

  { id: 'VM7',     degree: 'V',    suffix: 'Maj7', quality: 'maj7', voicing: GMaj7  },
  { id: 'V7',      degree: 'V',    suffix: '7',    quality: 'dom7', voicing: G7     },
  { id: 'vm7',     degree: 'V',    suffix: 'min7', quality: 'min7', voicing: Gmin7  },
  { id: 'vdim7',   degree: 'V',    suffix: 'm7b5', quality: 'm7b5', voicing: Gm7b5  },
  { id: 'bVM7',    degree: 'bV',   suffix: 'Maj7', quality: 'maj7', voicing: GbMaj7 },

  { id: 'vim7',    degree: 'VI',   suffix: 'min7', quality: 'min7', voicing: Amin7  },
  { id: 'vidim7',  degree: 'VI',   suffix: 'm7b5', quality: 'm7b5', voicing: Am7b5  },
  { id: 'bVIM7',   degree: 'bVI',  suffix: 'Maj7', quality: 'maj7', voicing: AbMaj7 },
  { id: 'bVI7',    degree: 'bVI',  suffix: '7',    quality: 'dom7', voicing: Ab7    },

  { id: 'viim7',   degree: 'VII',  suffix: 'min7', quality: 'min7', voicing: Bmin7  },
  { id: 'viidim7', degree: 'VII',  suffix: 'm7b5', quality: 'm7b5', voicing: Bm7b5  },
  { id: 'bVIIM7',  degree: 'bVII', suffix: 'Maj7', quality: 'maj7', voicing: BbMaj7 },
  { id: 'bVII7',   degree: 'bVII', suffix: '7',    quality: 'dom7', voicing: Bb7    },
  { id: 'bviim7',  degree: 'bVII', suffix: 'min7', quality: 'min7', voicing: Bbmin7 },

  // --- Secondary dominants ------------------------------------------------
  { id: 'I7sec',   degree: 'I',    suffix: '7',    quality: 'dom7', voicing: C7     },
  { id: 'II7sec',  degree: 'II',   suffix: '7',    quality: 'dom7', voicing: D7     },
  { id: 'III7sec', degree: 'III',  suffix: '7',    quality: 'dom7', voicing: E7     },
  { id: 'VI7sec',  degree: 'VI',   suffix: '7',    quality: 'dom7', voicing: A7     },
  { id: 'VII7sec', degree: 'VII',  suffix: '7',    quality: 'dom7', voicing: B7     },

  // --- Augmented chords ---------------------------------------------------
  { id: 'aug1',    degree: 'I',    suffix: 'aug',  quality: 'aug',  voicing: Caug   },
  { id: 'aug2',    degree: 'IV',   suffix: 'aug',  quality: 'aug',  voicing: Faug   },
  { id: 'aug3',    degree: 'II',   suffix: 'aug',  quality: 'aug',  voicing: Daug   },
  { id: 'aug4',    degree: 'V',    suffix: 'aug',  quality: 'aug',  voicing: Gaug   },

  // --- Diminished chords --------------------------------------------------
  { id: 'dim1',    degree: 'I',    suffix: '°',    quality: 'dim7', voicing: Cdim   },
  { id: 'dim2',    degree: 'IV',   suffix: '°',    quality: 'dim7', voicing: Fdim   },
  { id: 'dim3',    degree: 'V',    suffix: '°',    quality: 'dim7', voicing: Gdim   }
];

// Registry for the currently selected key
const CHORD_INFO_BY_LABEL = {};
const CHORD_INFO_BY_ID = {};
let currentKey = KEYS[0];

function pcNoteName(pc, preferFlat) {
  return (preferFlat ? PC_FLAT : PC_SHARP)[((pc % 12) + 12) % 12];
}

// Name of the root of `degree` in `key`, spelled with the proper letter
// (e.g. bII in C = Db, bII in D = Eb, bII in B = C).
function spellRoot(key, degree) {
  const spec = DEGREE_SPELLING[degree];
  const targetPc = (((key.tonicPc + spec.semis) % 12) + 12) % 12;
  const letter = (key.letter + spec.step) % 7;
  const naturalPc = NATURAL_PCS[letter];
  let diff = (targetPc - naturalPc + 12) % 12;
  if (diff > 6) diff -= 12;

  if (diff === 0) return LETTER_NAMES[letter];

  if (diff === 1 || diff === -1) {
    const candidate = LETTER_NAMES[letter] + (diff > 0 ? '#' : 'b');
    // practical respelling for notes that would look awkward (E#, B#, Cb, Fb)
    if (candidate === 'E#' || candidate === 'B#' || candidate === 'Cb' || candidate === 'Fb') {
      return pcNoteName(targetPc, key.preferFlat);
    }
    return candidate;
  }

  // double accidentals: use the simplest enharmonic name for the key
  return pcNoteName(targetPc, key.preferFlat);
}

function parseNote(note) {
  const match = /^([A-G][#b]?)(-?\d+)$/.exec(note);
  if (!match) throw new Error('Invalid note name: ' + note);
  return { pc: PC_BY_NAME[match[1]], octave: parseInt(match[2], 10) };
}

// transpose a list of note names by `delta` semitones
function transposeVoicing(voicing, delta, preferFlat) {
  return voicing.map(note => {
    const parsed = parseNote(note);
    const shifted = parsed.pc + delta;
    const newPc = ((shifted % 12) + 12) % 12;
    const newOctave = parsed.octave + Math.floor(shifted / 12);
    return pcNoteName(newPc, preferFlat) + newOctave;
  });
}

// shortest transposition distance from C (range -6 .. +5 semitones)
function transpositionDelta(tonicPc) {
  return ((tonicPc + 6) % 12) - 6;
}

function buildChordRegistry() {
  Object.keys(CHORD_INFO_BY_LABEL).forEach(k => delete CHORD_INFO_BY_LABEL[k]);
  Object.keys(CHORD_INFO_BY_ID).forEach(k => delete CHORD_INFO_BY_ID[k]);

  const delta = transpositionDelta(currentKey.tonicPc);

  CHORD_DEFS.forEach(def => {
    const label = spellRoot(currentKey, def.degree) + def.suffix;
    const notes = delta === 0
      ? def.voicing.slice()
      : transposeVoicing(def.voicing, delta, currentKey.preferFlat);

    const info = {
      id: def.id,
      label: label,
      degree: def.degree,
      quality: def.quality,
      rootPc: (currentKey.tonicPc + DEGREE_SPELLING[def.degree].semis) % 12,
      notes: notes
    };

    CHORD_INFO_BY_ID[def.id] = info;
    CHORD_INFO_BY_LABEL[label] = info;
  });
}

// Lookup helpers used by the audio engine
function getChordNotes(chordName) {
  const info = CHORD_INFO_BY_LABEL[chordName];
  return info ? info.notes : undefined;
}

function getChordInfo(chordName) {
  return CHORD_INFO_BY_LABEL[chordName];
}

function getChordInfoById(id) {
  return CHORD_INFO_BY_ID[id];
}

// ---------------------------------------------------------------------------
// UI
// ---------------------------------------------------------------------------

function updateHarmonyUI(key) {
  if (typeof document === 'undefined') return;

  // chord buttons in the palettes
  CHORD_DEFS.forEach(def => {
    const el = document.getElementById(def.id);
    if (el) el.textContent = CHORD_INFO_BY_ID[def.id].label;
  });

  // chords already placed in the cadence slots
  document.querySelectorAll('#cadence > [data-chord-id]').forEach(slot => {
    const info = CHORD_INFO_BY_ID[slot.dataset.chordId];
    if (info) slot.textContent = info.label;
  });

  // mode names (parallel modes of the selected key root)
  const modeRoot = key.mode === 'minor' ? key.name.slice(0, -1) : key.name;
  document.querySelectorAll('.grid_modes > div > span').forEach((span, i) => {
    if (MODE_NAMES[i]) span.textContent = modeRoot + ' ' + MODE_NAMES[i];
  });
}

function applyKey(keyName) {
  const key = KEYS.find(k => k.name === keyName);
  if (!key) return;
  currentKey = key;
  buildChordRegistry();
  updateHarmonyUI(key);

  if (typeof document !== 'undefined') {
    const select = document.getElementById('keyselect');
    if (select && select.value !== key.name) select.value = key.name;
  }
}

function initKeySelector() {
  if (typeof document === 'undefined') return;

  const select = document.getElementById('keyselect');
  if (select) {
    select.innerHTML = '';
    KEYS.forEach(key => {
      const option = document.createElement('option');
      option.value = key.name;
      option.textContent = key.name;
      select.appendChild(option);
    });
    select.value = currentKey.name;
    select.addEventListener('change', () => applyKey(select.value));
  }

  applyKey(currentKey.name);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initKeySelector);
  } else {
    initKeySelector();
  }
}
