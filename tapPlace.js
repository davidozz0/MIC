// ---------------------------------------------------------------------------
// tapPlace.js - touch-friendly tap-to-place for the cadence slots (iPad)
//
// Normal mode:
//   tap a chord card   -> plays it (existing toSeq.js) + selects it (pending)
//   tap an empty slot  -> places the selected chord
//   tap a filled slot  -> removes the chord (or replaces it if a chord is
//                         currently selected)
// Flow Mode:
//   the active Flow chord is the pending chord; tap a slot to place it there.
//
// Desktop drag & drop (dragandDrop.js) keeps working unchanged.
// ---------------------------------------------------------------------------

let tapSelectedId = null;

function tapClearSelection() {
  if (tapSelectedId) {
    const prev = document.getElementById(tapSelectedId);
    if (prev) prev.classList.remove('tap-selected');
  }
  tapSelectedId = null;
}

function tapSetSelection(cardEl) {
  if (tapSelectedId === cardEl.id) {
    tapClearSelection();
    return;
  }
  tapClearSelection();
  tapSelectedId = cardEl.id;
  cardEl.classList.add('tap-selected');
}

function tapEmptySlot(slot) {
  slot.className = 'empty';
  slot.textContent = '';
  slot.innerHTML = '<i class="add_svg far fa-plus-square"></i>';
  slot.removeAttribute('draggable');
  delete slot.dataset.chordId;
}

function tapPlaceInSlot(slot, sourceEl) {
  slot.className = '';
  slot.textContent = sourceEl.textContent;
  slot.dataset.chordId = sourceEl.id;
  slot.setAttribute('draggable', true);

  Array.from(sourceEl.classList).forEach(cls => {
    if (cls === 'tap-selected' || cls.indexOf('flow-') === 0) return;
    slot.classList.add(cls);
  });
}

function tapHandleSlot(slot, pendingId) {
  if (!slot || slot.classList.contains('blocked')) return;

  if (pendingId) {
    const sourceEl = document.getElementById(pendingId);
    if (sourceEl) tapPlaceInSlot(slot, sourceEl);
    return;
  }

  if (slot.classList.contains('chords')) {
    tapEmptySlot(slot);
  }
}

function tapHandlePaletteTap(cardEl) {
  // In Flow Mode the flow selection is the active (pending) chord
  if (typeof flowModeOn !== 'undefined' && flowModeOn) return;
  tapSetSelection(cardEl);
}

function tapHandleDocumentClick(e) {
  const target = e.target;
  if (!target || typeof target.closest !== 'function') return;

  const card = target.closest('.grid_chords1 .chords, .grid_chords2 .chords');
  if (card) {
    tapHandlePaletteTap(card);
    return;
  }

  const slot = target.closest('#cadence > div');
  if (!slot || slot.classList.contains('blocked')) return;

  let pendingId = tapSelectedId;
  if (typeof flowModeOn !== 'undefined' && flowModeOn) {
    pendingId = (typeof flowSelectedCard !== 'undefined' && flowSelectedCard)
      ? flowSelectedCard.id
      : null;
  }

  tapHandleSlot(slot, pendingId);

  // in normal mode clear the pending chord once it has been placed
  if (pendingId && pendingId === tapSelectedId) {
    tapClearSelection();
  }
}

function tapPlaceInit() {
  document.addEventListener('click', tapHandleDocumentClick);

  const flowToggle = document.getElementById('flowtoggle');
  if (flowToggle) {
    flowToggle.addEventListener('click', tapClearSelection);
  }

  const clearBtn = document.getElementById('clearbutton');
  if (clearBtn) {
    clearBtn.addEventListener('click', tapClearSelection);
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tapPlaceInit);
  } else {
    tapPlaceInit();
  }
}
