// grab element id
let gridChords = document.querySelector('.grid_chords1');
gridChords.addEventListener('click', playTheChord);

let gridChords2 = document.querySelector('.grid_chords2');
if (gridChords2) gridChords2.addEventListener('click', playTheChord);

//plays chord by clicking once
function playTheChord(e) {
    if(e.target === e.currentTarget) return;

    const chordEl = e.target.closest('.chords');
    if(!chordEl || !e.currentTarget.contains(chordEl)) return;

    const notes = getChordNotes(chordEl.textContent);
    if(!notes) return;

    highlightChordNotes(notes);

    if(synthmode.classList.contains('activated')) synth.triggerAttackRelease(notes, 1);
    else sampler.triggerAttackRelease(notes, 1);
}
