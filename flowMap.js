// ---------------------------------------------------------------------------
// flowMap.js - static harmonic transition graph ("Flow Mode")
//
// One deduplicated node per harmonic function; the graph is written only with
// roman numerals / functions and works for all 12 keys of the key selector.
//
// Node fields:
//   cards            : existing card ids in index.html representing this node
//   primary          : strong / natural resolutions
//   secondary        : optional deviations / modal borrowings / deceptive moves
//   slashSuggestions : alternative-bass voicings written as "X/Y" (Mugglin
//                      notation: chord X over scale degree Y in the bass).
//                      X is a node key, Y is resolved to the real bass note of
//                      the active key at runtime (e.g. "I/3" -> C/E in C,
//                      D/F# in D). Entries are stored as raw X/Y strings on
//                      purpose: no key-specific note is hardcoded here.
//
// Mugglin generic-map OCR names have been aligned to the MIC harmonic keys:
//   II7 -> V7/V, III7 -> V7/vi, VI7 -> V7/ii, VII7 -> V7/iii (I7 -> V7/IV)
//   #IVm7b5 -> card sivdim7 (present in MIC)
//   VIm7b5/b3, #IVm7b5/b3 -> discarded: slash variants over "b3" not present
//   #Idim7, #IIdim7, bII7 (Db7), Idim/b3, VIm7b5/b3 -> not represented in MIC
// ---------------------------------------------------------------------------

const FLOW_MAP = {
  "I": {
    cards: ["IM7"],
    primary: ["IV", "V", "vi"],
    secondary: ["ii", "iii", "iv", "bVI", "bVII"],
    slashSuggestions: ["I/3", "I/5"]
  },
  "ii": {
    cards: ["iim7"],
    primary: ["V"],
    secondary: ["IV", "bVII"],
    slashSuggestions: []
  },
  "iii": {
    cards: ["iiim7"],
    primary: ["vi"],
    secondary: ["IV", "ii"],
    slashSuggestions: []
  },
  "IV": {
    cards: ["IVM7"],
    primary: ["V"],
    secondary: ["I", "ii", "iv"],
    slashSuggestions: ["IV/1"]
  },
  "V": {
    cards: ["V7"],
    primary: ["I"],
    secondary: ["vi", "IV"],
    slashSuggestions: ["V/2", "V/1"]
  },
  "vi": {
    cards: ["vim7"],
    primary: ["ii", "IV"],
    secondary: ["V", "V7/ii"],
    slashSuggestions: []
  },
  "VIIm7b5": {
    cards: ["viidim7"],
    primary: ["I"],
    secondary: ["iii"],
    slashSuggestions: []
  },
  "V7/IV": {
    cards: ["I7sec", "I7"],
    primary: ["IV"],
    secondary: ["I", "ii"],
    slashSuggestions: []
  },
  "V7/V": {
    cards: ["II7sec", "II7"],
    primary: ["V"],
    secondary: ["vi"],
    slashSuggestions: []
  },
  "V7/vi": {
    cards: ["III7sec"],
    primary: ["vi"],
    secondary: ["V7/ii"],
    slashSuggestions: []
  },
  "V7/ii": {
    cards: ["VI7sec"],
    primary: ["ii"],
    secondary: ["V7/V"],
    slashSuggestions: []
  },
  "V7/iii": {
    cards: ["VII7sec"],
    primary: ["iii"],
    secondary: ["vi"],
    slashSuggestions: []
  },
  "#IVm7b5": {
    cards: ["sivdim7"],
    primary: ["V"],
    secondary: ["iii"],
    slashSuggestions: []
  },
  "iv": {
    cards: ["ivm7"],
    primary: ["I"],
    secondary: ["bVII"],
    slashSuggestions: []
  },
  "bII": {
    cards: ["bIIM7"],
    primary: ["I"],
    secondary: ["V"],
    slashSuggestions: []
  },
  "bVI": {
    cards: ["bVIM7"],
    primary: ["bVII", "V"],
    secondary: ["I"],
    slashSuggestions: []
  },
  "bVI7": {
    cards: ["bVI7"],
    primary: ["V"],
    secondary: ["bII"],
    slashSuggestions: []
  },
  "bVII": {
    cards: ["bVIIM7"],
    primary: ["I"],
    secondary: ["IV"],
    slashSuggestions: []
  },
  "bVII7": {
    cards: ["bVII7"],
    primary: ["I"],
    secondary: ["IV"],
    slashSuggestions: []
  }
};
