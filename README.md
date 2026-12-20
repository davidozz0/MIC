# Modal Interchange Chords (MIC)

A browser-based music theory and chord progression playground for exploring **modal interchange** (borrowed chords), secondary dominants, augmented/diminished chords, harmonic transitions and chord playback — with a focus on touch use on iPad.

The app is a static front-end site: no build step, no backend, no framework.

- Live version: <https://davidozz0.github.io/MIC/>
- Repository: <https://github.com/davidozz0/MIC>

## Original project

This repository is a fork of **Modal Interchange Chords** created by **Taric Lallai** (2021):

- Original repository: <https://github.com/guitaric/MIC>
- Original live site: <https://guitaric.github.io/MIC/>

The original app displayed modal interchange chords of C (I–VII across the seven parallel modes), played them with Tone.js, let the user drag chords into a cadence and drive them with a step sequencer, synth modes and an arpeggiator.

The original repository has no explicit license file and its footer stated "All Rights Reserved". This fork keeps the original attribution and is intended for personal / educational use.

## What this project does

The page shows a grid of chords for the selected tonic:

- columns: scale degrees **I–VII**
- rows: the seven parallel modes (Lydian, Ionian, Mixolydian, Dorian, Aeolian, Phrygian, Locrian)
- on the right: the **Progression Keyboard View**, a live visual mirror of the chord progression slots

You can:

- **choose a key** (12 major + 12 minor keys): the whole grid, the chord labels, the notes, the sequences already placed in the cadence and the keyboard are transposed automatically;
- **tap/click any chord** to play it (piano sampler or synth according to Synth Mode) and highlight its keys on the on-screen keyboard;
- **build a chord progression** in the *Chords To Play* slots and follow it in the **Progression Keyboard View** (up to two chords per row with chord name, roman degree, textual notes and a 2-octave mini keyboard highlighting the chord keys; the active row is highlighted during playback);
- **play/stop the loop** (`Space`), clear it (`c`), set the number of bars and BPM;
- switch on **Synth Mode** and **Arp Mode** (13 arpeggiator patterns) and choose the synth type;
- program rhythm, bass, chord, kick and snare in the 16-step **Sequencer**;
- use **Flow Mode** to see harmonic transitions between chords;
- on iPad, **tap-to-place** chords into the progression slots instead of dragging.

## Modifications in this fork

### 1. Key selector and transposition (`harmony.js`)

- Added a **Key** selector with **12 major keys and 12 minor keys** (`C`, `Cm`, `Db`, `C#m`, `D`, `Dm`, …).
- Added `harmony.js`: chords are described relative to the tonic (degree + quality + reference voicing for C). Changing key regenerates labels, notes and a chord registry used by the audio engine.
- Replaced the original `eval(chordName)` lookups in playback with safe registry lookups (`getChordNotes`, `getChordInfo`).
- Chords already placed in the cadence are re-labelled when the key changes.

### 2. Piano keyboard (`keyboard.js`, `keyboard.css`)

- Replaced the original "How to use / What are modal interchange chords / About" panel with an interactive piano keyboard (**C2–C6**, 29 white keys + 20 black keys).
- When a chord is played (by tap, sequencer or arpeggiator) its keys are highlighted and the **note names are shown in a strip above the keyboard**, aligned with the active keys.
- The keyboard keeps the last played chord highlighted until another chord is played.
- Tapping a chord card no longer relies on hover states.

### 3. Flow Mode — harmonic transition maps (`flowMap.js`, `flow.js`, `flow.css`)

Inspired by **Stephen Mugglin's "Big Map" chord progression maps** (<https://mugglinworks.com/chordmaps/>):

- <https://mugglinworks.com/chordmaps/GenericMap.pdf> (major keys)
- <https://mugglinworks.com/chordmaps/GenericMapMinor.pdf> (minor keys)

Flow Mode is a touch-first harmonic helper, off by default:

- the graph is a **static adjacency map written only in roman numerals / harmonic functions**, so it works for every key of the selector;
- **major and minor rule sets are kept separate**: `FLOW_MAP` (major) and `FLOW_MAP_MINOR` (minor); the active map follows the selected key;
- nodes are **deduplicated** (one node per harmonic function) and highlight **exact cards by degree + quality / modal row**;
- every source node has a `primary` list (strong/natural resolutions), a `secondary` list (deviations and modal borrowings) and optional `slashSuggestions`;
- **slash chords X/Y** follow Mugglin's notation ("chord X over scale note Y in the bass") and are **resolved at runtime** against the active key — including minor-key scale notes such as `b3`, `b6`, `b7` (e.g. `im/b3` → `Cmin7/Eb` in Cm, `Amin7/C` in Am);
- tapping a chord **plays it and selects it**: destination cards get `.flow-primary` / `.flow-secondary`, unrelated cards are dimmed, and the last chord stays selected;
- a fixed bottom inspection bar shows **Primary + Slash bass** on the first row and **Secondary** on the second row; destination and slash chips are tappable (they select/play the chord or play the alternate-bass voicing);
- turning Flow Mode off restores the normal visual style;
- Mugglin symbols that have no exact counterpart in MIC are discarded; OCR/extension duplicates are normalised to the repo harmonic keys (e.g. `II7` → `V7/V`, `III7` → `V7/vi`).

### 4. Progression Keyboard View (`progression.js`, `progression.css`)

The original right-hand column (**Secondary Dominants**, **Augmented Chords**, **Diminished Chords**) has been replaced in the UI by a **Progression Keyboard View** connected to the *Chords To Play* cadence slots:

- active slots are shown in rows of at most **2 chords** (based on *Number of Bars*, e.g. 4 bars → 2 rows, 8 bars → 4 rows); empty slots show an `Empty` placeholder;
- each chord cell shows:
  - the **chord name** (e.g. `DbMaj7`)
  - its **roman degree** (e.g. `bII`, `iv`; lowercase for minor qualities)
  - the **textual notes** (e.g. `Db Ab C F`)
  - a **2-octave SVG mini keyboard** (C3–B4, 14 white + 10 black keys) with the chord keys highlighted; notes outside that range are folded into the window by octave;
- the view is synchronized with the slots through a `MutationObserver` (place / replace / remove / clear, key change, number of bars);
- during playback the **active row** (`.prog-row-active`) and the active chord (`.prog-chord-active`) are highlighted, and the highlight is removed when playback stops.

Only the UI rendering of Secondary Dominants / Augmented / Diminished was removed: **their data and functions are preserved** in `harmony.js` (`CHORD_DEFS`, chord registry) and in the Flow Mode graphs (`FLOW_MAP`, `FLOW_MAP_MINOR`). Flow Mode destination chips for graph-only chords still display their labels from the registry and can play them (with keyboard highlight), even though no card is rendered in the right column.

### 5. iPad compatibility (`ipad.css`, `tapPlace.js`, `tapPlace.css`)

- **iPad Air 5th gen (2022)** CSS viewport: **1180 × 820** landscape (820 × 1180 portrait, 2× DPR).
- In landscape the page fits **without scroll** at 1180 × 820: a dedicated compact grid (`ipad.css`) arranges key/romans/Flow toggle, chord grid, other chord groups, transport controls, full-width keyboard, cadence slots and sequencer.
- A **30 px empty space at the top** leaves room for the iPad status bar / browser bar that stays visible even in fullscreen.
- **Touch-first**:
  - no `:hover` rules are active on touch devices (`@media (hover: hover)` only), so buttons and chords no longer stay zoomed/coloured after a tap;
  - **tap-to-place**: tap a chord to select it (blue ring), then tap an empty cadence slot to place it; tap a filled slot to remove it, or replace it if a chord is selected; in Flow Mode the active Flow chord is placed;
  - desktop HTML5 drag & drop continues to work unchanged;
  - bottom Flow bar has a compact reserved layout in Flow Mode so the cadence slots stay visible and tappable.

### 6. UI cleanup and app icons

- Removed the original title header, the three top-right info/about/question buttons, the explanatory description panel and the copyright footer.
- Moved the Key selector next to the roman numeral headings and compacted the right-hand chord groups.
- Added app icons: `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png` (180×180), `icon-512.png`, `site.webmanifest` and a theme colour.
- Added the page to the home screen on iPad via Safari → Share → **Add to Home Screen**.

## Project structure

| File | Role |
|---|---|
| `index.html` | Page markup, controls, chord cards, keyboard container, Flow bar |
| `arrays.js` | Note stream (C2–B6), Tone.js sampler, arpeggiator patterns |
| `chords.js` | Reference chord voicings written for C |
| `harmony.js` | Keys (major/minor), chord registry, spelling/transposition, chord labels |
| `controls.js` | Play/pause (`Space`), clear (`c`), number of bars |
| `dragandDrop.js` | Desktop drag & drop into cadence slots / trash |
| `tapPlace.js` | Touch tap-to-place for cadence slots |
| `toSeq.js` | Click/tap a chord card → play + keyboard highlight |
| `sequencer grid.js` | Toggle sequencer steps |
| `newtime.js` | Transport state, arpeggiator, synth/arp toggles, chord playback helper |
| `master.js` | Tone.js synths, BPM, 16th-note transport loop |
| `repeat.js` | Playback step: colors, arpeggiator, sequencer, drums |
| `keyboard.js` | Builds the C2–C6 keyboard and highlights chord notes / labels |
| `flowMap.js` | Static major and minor harmonic transition graphs |
| `flow.js` | Flow Mode state, selection, exact highlighting, inspector bar, runtime slash resolution |
| `progression.js` | Progression Keyboard View: rows of cadence chords, mini SVG keyboards, playback sync |
| `style.css`, `layout.css`, `colors.css`, `design.css`, `cadence.css` | Base layout and design |
| `keyboard.css`, `flow.css`, `progression.css`, `tapPlace.css`, `ipad.css` | Keyboard, Flow Mode, Progression view, tap-to-place and iPad layout |
| `favicon*`, `apple-touch-icon.png`, `icon-512.png`, `site.webmanifest` | Icons and web app manifest |

## Run locally

Serve the folder with any static HTTP server, for example:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/>. Opening `index.html` directly with `file://` is not recommended because audio samples and some features expect HTTP.

Audio uses Tone.js 14.8.9 and the Salamander piano samples from `tonejs.github.io`. An internet connection is required for Tone.js, fonts, Font Awesome and the piano samples.

## Credits

- Original **Modal Interchange Chords** app: Taric Lallai (2021) — <https://github.com/guitaric/MIC>
- Chord maps and harmonic transition concept: Stephen Mugglin — <https://mugglinworks.com/chordmaps/>
- Audio engine: [Tone.js](https://tonejs.github.io/)
- Icons/graphics in the app: original project + this fork
