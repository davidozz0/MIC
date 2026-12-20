// ---------------------------------------------------------------------------
// keyboard.js - renders the piano keyboard used to visualize chords
//
// Every key carries `data-note` (e.g. "C4", "C#4") and `data-midi` so that
// chord highlighting can be added later without changing the markup.
// ---------------------------------------------------------------------------

const PIANO_START_MIDI = 36; // C2
const PIANO_END_MIDI = 84;   // C6

const PIANO_NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const PIANO_BLACK_PCS = [1, 3, 6, 8, 10];

function buildKeyboard(container, startMidi, endMidi) {
    if (!container) return;

    const whiteKeys = [];
    const blackKeys = [];

    for (let midi = startMidi; midi <= endMidi; midi++) {
        const pc = midi % 12;
        const octave = Math.floor(midi / 12) - 1;
        const note = PIANO_NOTE_NAMES[pc] + octave;

        if (PIANO_BLACK_PCS.indexOf(pc) > -1) {
            // the black key sits between the previous white key and the next one
            blackKeys.push({ midi: midi, note: note, leftWhiteIndex: whiteKeys.length - 1 });
        } else {
            whiteKeys.push({ midi: midi, note: note, pc: pc });
        }
    }

    container.innerHTML = '';
    container.style.setProperty('--white-count', whiteKeys.length);

    whiteKeys.forEach(key => {
        const el = document.createElement('div');
        el.className = 'piano-key white';
        el.dataset.note = key.note;
        el.dataset.midi = key.midi;

        if (key.pc === 0) {
            const label = document.createElement('span');
            label.className = 'key-label';
            label.textContent = key.note;
            el.appendChild(label);
        }

        container.appendChild(el);
    });

    blackKeys.forEach(key => {
        const el = document.createElement('div');
        el.className = 'piano-key black';
        el.dataset.note = key.note;
        el.dataset.midi = key.midi;
        el.style.left = ((key.leftWhiteIndex + 1) * 100 / whiteKeys.length) + '%';
        container.appendChild(el);
    });
}

buildKeyboard(document.getElementById('piano'), PIANO_START_MIDI, PIANO_END_MIDI);

// ---------------------------------------------------------------------------
// Chord highlighting
// ---------------------------------------------------------------------------

let highlightedKeyboardKey = '';

function keyboardNoteToMidi(note) {
    try {
        const parsed = parseNote(note);
        return (parsed.octave + 1) * 12 + parsed.pc;
    } catch (err) {
        return null;
    }
}

function clearKeyboardHighlight() {
    document.querySelectorAll('#piano .piano-key.active').forEach(el => {
        el.classList.remove('active');
    });
    highlightedKeyboardKey = '';
}

// Color the keys of the given chord (array of note names, e.g. ["C3","E3","G3","B3"]).
// The previous highlight is replaced; calling it again with the same chord is a no-op.
function highlightChordNotes(notes) {
    if (!notes || !notes.length) return;

    const midis = notes
        .map(keyboardNoteToMidi)
        .filter(midi => midi !== null)
        .sort((a, b) => a - b);

    const key = midis.join(',');
    if (key === highlightedKeyboardKey) return;

    clearKeyboardHighlight();

    midis.forEach(midi => {
        const keyEl = document.querySelector(`#piano .piano-key[data-midi="${midi}"]`);
        if (keyEl) keyEl.classList.add('active');
    });

    highlightedKeyboardKey = key;
}
