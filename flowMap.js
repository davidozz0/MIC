// ---------------------------------------------------------------------------
// flowMap.js - static harmonic transition graphs ("Flow Mode")
//
// Two separate rule sets:
//   FLOW_MAP       : major keys (GenericMap)  - already verified, unchanged
//   FLOW_MAP_MINOR : minor keys (GenericMapMinor)
//
// One deduplicated node per harmonic function; graphs are written only with
// roman numerals / functions and work for every key of the key selector.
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

// ---------------------------------------------------------------------------
// Minor keys - based on Mugglin "A Progression Map for Minor Keys" (GenericMapMinor)
//
// Mugglin minor functions are aligned to the existing MIC harmonic keys/cards
// (exact degree + quality/modal row); a card appears in one node only.
// Mugglin OCR / extension circles not represented exactly in MIC
// (#iv°7, iii°7, bIII+ aug on bIII, bviim7b5, Vm7b5 etc.) are discarded.
//
// X/Y slash notation follows Mugglin: chord function X over scale note Y of
// the minor key (Y may be 1..7, b3, b6, b7, ...). Bass notes are resolved at
// runtime from the active key, never hardcoded here.
// ---------------------------------------------------------------------------

const FLOW_MAP_MINOR = {
  // minor tonic (im)
  "i": {
    cards: ["im7"],
    primary: ["ivm", "V", "bVI"],
    secondary: ["ii°", "bVI7", "bVII7"],
    slashSuggestions: ["im/5", "im/b3"]
  },
  // pre-dominant ii° (iidim7 = ii m7b5 / Aeolian row)
  "ii°": {
    cards: ["iidim7"],
    primary: ["V"],
    secondary: ["i"],
    slashSuggestions: ["vii°/2"]
  },
  // leading-tone vii° (viidim7 = VII m7b5)
  "vii°": {
    cards: ["viidim7"],
    primary: ["i"],
    secondary: ["V"],
    slashSuggestions: []
  },
  // minor subdominant ivm
  "ivm": {
    cards: ["ivm7"],
    primary: ["V"],
    secondary: ["i", "bVII7"],
    slashSuggestions: ["ivm/b6", "ivm/1"]
  },
  // Neapolitan bII
  "bII": {
    cards: ["bIIM7"],
    primary: ["V"],
    secondary: ["i"],
    slashSuggestions: ["bII/4"]
  },
  // dominant V (V7)
  "V": {
    cards: ["V7"],
    primary: ["i"],
    secondary: ["bVI", "ivm"],
    slashSuggestions: ["V/1"]
  },
  // borrowed submediant bVI
  "bVI": {
    cards: ["bVIM7"],
    primary: ["ivm", "ii°"],
    secondary: ["V", "bVII7"],
    slashSuggestions: []
  },
  // backdoor dominant bVII7 (Mugglin bVII 9)
  "bVII7": {
    cards: ["bVII7"],
    primary: ["i"],
    secondary: [],
    slashSuggestions: []
  },
  // augmented-sixth / bVI7 (Mugglin bVI7 = bVI aug6)
  "bVI7": {
    cards: ["bVI7"],
    primary: ["i"],
    secondary: ["V"],
    slashSuggestions: []
  },
  // secondary dominant of bVI (Mugglin bIII 7,9,b9)
  "bIII7": {
    cards: ["bIII7"],
    primary: ["bVI"],
    secondary: ["ivm"],
    slashSuggestions: []
  },
  // secondary dominant of ivm (Mugglin I 7,b9)
  "V7/iv": {
    cards: ["I7", "I7sec"],
    primary: ["ivm"],
    secondary: ["bII"],
    slashSuggestions: []
  },
  // secondary dominant of V (Mugglin II 7,b9)
  "V7/V": {
    cards: ["II7", "II7sec"],
    primary: ["V"],
    secondary: [],
    slashSuggestions: []
  },
  // half-diminished passing chord leading to V7/V (Mugglin vim7b5)
  "vim7b5": {
    cards: ["vidim7"],
    primary: ["V7/V"],
    secondary: [],
    slashSuggestions: []
  }
};
