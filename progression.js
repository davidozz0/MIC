// ---------------------------------------------------------------------------
// progression.js - "Progression Keyboard View"
//
// Mirrors the active cadence slots ("Chords To Play") in rows of at most two
// chords. Each chord shows: chord name, roman degree, textual notes and a
// 2-octave mini keyboard (C3-B4) with the chord keys highlighted.
// The row (and chord) being played is highlighted while the transport runs.
// ---------------------------------------------------------------------------

const PROG_MINI_LOW_MIDI = 48;   // C3
const PROG_MINI_HIGH_MIDI = 71;  // B4 (two octaves C3..B4)
const PROG_MINI_WHITE_PCS = [0, 2, 4, 5, 7, 9, 11];
const PROG_MINI_BLACK_PCS = [1, 3, 6, 8, 10];

let progLastActiveRow = null;
let progLastActiveSlot = null;

function progNoteToMidi(note) {
  try {
    const parsed = parseNote(note);
    return (parsed.octave + 1) * 12 + parsed.pc;
  } catch (err) {
    return null;
  }
}

// Fold a chord note into the fixed C3-B4 two-octave window (pitch class kept)
function progFoldMidi(midi) {
  let m = midi;
  while (m < PROG_MINI_LOW_MIDI) m += 12;
  while (m > PROG_MINI_HIGH_MIDI) m -= 12;
  return m;
}

function progNoteText(note) {
  return String(note).replace(/-?\d+$/, '');
}

function progFormatRoman(info) {
  if (!info) return '';
  let roman = info.degree || '';
  if (info.quality === 'min7' || info.quality === 'm7b5') {
    roman = roman.toLowerCase();
  } else if (info.quality === 'dim7') {
    roman = roman.toLowerCase() + '°';
  }
  return roman;
}

function progCreateSvgElement(name, attrs) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', name);
  Object.keys(attrs).forEach(key => el.setAttribute(key, attrs[key]));
  return el;
}

function buildProgressionMiniKeyboard(notes) {
  const activeMidis = {};
  (notes || []).forEach(note => {
    const midi = progNoteToMidi(note);
    if (midi !== null) activeMidis[progFoldMidi(midi)] = true;
  });

  const totalWhite = 14; // C3..B4
  const svgWidth = 280;
  const svgHeight = 64;
  const whiteWidth = svgWidth / totalWhite;
  const blackWidth = 12;
  const blackHeight = 39;

  const svg = progCreateSvgElement('svg', {
    viewBox: '0 0 ' + svgWidth + ' ' + svgHeight,
    class: 'prog-mini-svg',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true'
  });

  // white keys first
  let whiteIndex = 0;
  for (let midi = PROG_MINI_LOW_MIDI; midi <= PROG_MINI_HIGH_MIDI; midi++) {
    const pc = midi % 12;
    if (PROG_MINI_WHITE_PCS.indexOf(pc) === -1) continue;
    const attrs = {
      x: whiteIndex * whiteWidth,
      y: 0,
      width: whiteWidth,
      height: svgHeight,
      rx: 1.5,
      class: 'prog-mini-key prog-mini-white' + (activeMidis[midi] ? ' prog-mini-active' : ''),
      'data-midi': midi,
      'vector-effect': 'non-scaling-stroke'
    };
    svg.appendChild(progCreateSvgElement('rect', attrs));
    whiteIndex++;
  }

  // black keys on top
  for (let midi = PROG_MINI_LOW_MIDI; midi <= PROG_MINI_HIGH_MIDI; midi++) {
    const pc = midi % 12;
    if (PROG_MINI_BLACK_PCS.indexOf(pc) === -1) continue;
    let whitesBefore = 0;
    for (let m = PROG_MINI_LOW_MIDI; m < midi; m++) {
      if (PROG_MINI_WHITE_PCS.indexOf(m % 12) !== -1) whitesBefore++;
    }
    const boundaryX = whitesBefore * whiteWidth;
    const attrs = {
      x: boundaryX - blackWidth / 2,
      y: 0,
      width: blackWidth,
      height: blackHeight,
      rx: 1.5,
      class: 'prog-mini-key prog-mini-black' + (activeMidis[midi] ? ' prog-mini-active' : ''),
      'data-midi': midi,
      'vector-effect': 'non-scaling-stroke'
    };
    svg.appendChild(progCreateSvgElement('rect', attrs));
  }

  return svg;
}

function progSlotInfo(slotEl) {
  if (!slotEl) return null;
  if (slotEl.dataset && slotEl.dataset.chordId) {
    const info = getChordInfoById(slotEl.dataset.chordId);
    if (info) return info;
  }
  if (slotEl.classList && slotEl.classList.contains('chords')) {
    return getChordInfo(slotEl.textContent.trim()) || null;
  }
  return null;
}

function buildProgressionCell(slotEl, slotIndex) {
  const info = progSlotInfo(slotEl);
  const cell = document.createElement('div');
  cell.dataset.slotIndex = String(slotIndex);

  if (!info) {
    cell.className = 'prog-chord prog-chord-empty';
    const label = document.createElement('span');
    label.className = 'prog-empty-label';
    label.textContent = 'Empty';
    cell.appendChild(label);
    return cell;
  }

  cell.className = 'prog-chord';

  const head = document.createElement('div');
  head.className = 'prog-chord-head';

  const name = document.createElement('span');
  name.className = 'prog-chord-name';
  name.textContent = info.label;

  const roman = document.createElement('span');
  roman.className = 'prog-roman';
  roman.textContent = progFormatRoman(info);

  head.appendChild(name);
  head.appendChild(roman);

  const notes = document.createElement('div');
  notes.className = 'prog-notes';
  notes.textContent = info.notes.map(progNoteText).join(' ');

  const miniKeyboard = buildProgressionMiniKeyboard(info.notes);

  cell.appendChild(head);
  cell.appendChild(notes);
  cell.appendChild(miniKeyboard);
  return cell;
}

function progressionApplyActiveState() {
  const container = document.getElementById('progressionView');
  if (!container) return;
  const playBtn = document.getElementById('playbutton');
  const playing = (typeof Tone !== 'undefined' && Tone.Transport && Tone.Transport.state === 'started') ||
    (playBtn && playBtn.textContent.indexOf('Pause') === 0);
  const pos = (typeof position === 'number') ? position : 0;
  const activeRow = playing ? Math.floor(pos / 2) : -1;
  const activeSlot = playing ? pos : -1;

  if (activeRow !== progLastActiveRow) {
    container.querySelectorAll('.prog-row').forEach((row, idx) => {
      row.classList.toggle('prog-row-active', idx === activeRow);
    });
    progLastActiveRow = activeRow;
  }

  if (activeSlot !== progLastActiveSlot) {
    container.querySelectorAll('.prog-chord').forEach(cell => {
      const idx = parseInt(cell.dataset.slotIndex, 10);
      cell.classList.toggle('prog-chord-active', idx === activeSlot);
    });
    progLastActiveSlot = activeSlot;
  }
}

function renderProgressionView() {
  const container = document.getElementById('progressionView');
  const cadence = document.getElementById('cadence');
  if (!container || !cadence) return;

  const loopInput = document.getElementById('loopNr');
  let bars = loopInput ? parseInt(loopInput.value, 10) : 8;
  if (!bars || bars < 1) bars = 1;
  if (bars > 8) bars = 8;

  const slots = Array.from(cadence.children);
  container.innerHTML = '';
  progLastActiveRow = null;
  progLastActiveSlot = null;

  for (let start = 0; start < bars; start += 2) {
    const row = document.createElement('div');
    row.className = 'prog-row';
    row.dataset.rowIndex = String(start / 2);

    for (let k = 0; k < 2 && start + k < bars; k++) {
      const slotIndex = start + k;
      row.appendChild(buildProgressionCell(slots[slotIndex], slotIndex));
    }
    container.appendChild(row);
  }

  progressionApplyActiveState();
}

function progressionInit() {
  const cadence = document.getElementById('cadence');
  const container = document.getElementById('progressionView');
  if (!cadence || !container) return;

  renderProgressionView();

  const observer = new MutationObserver(mutations => {
    for (let i = 0; i < mutations.length; i++) {
      const m = mutations[i];
      if (m.type === 'childList' || m.type === 'characterData') {
        renderProgressionView();
        return;
      }
      if (m.type === 'attributes' && m.attributeName === 'data-chord-id') {
        renderProgressionView();
        return;
      }
    }
  });
  observer.observe(cadence, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['data-chord-id']
  });

  const loopInput = document.getElementById('loopNr');
  if (loopInput) loopInput.addEventListener('change', renderProgressionView);

  const keySelect = document.getElementById('keyselect');
  if (keySelect) keySelect.addEventListener('change', renderProgressionView);

  setInterval(progressionApplyActiveState, 80);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', progressionInit);
  } else {
    progressionInit();
  }
}
