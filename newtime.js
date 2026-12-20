const plays = 16;
let pace = 0;
let position = 0;

// intervals (in semitones from the chord root) for each chord quality
const ARP_INTERVALS = {
  maj7: [0, 4, 7, 11],
  dom7: [0, 4, 7, 10],
  min7: [0, 3, 7, 10],
  m7b5: [0, 3, 6, 10],
  aug:  [0, 4, 8, 12],
  dim7: [0, 3, 6, 9]
};

//play the arpeggiator-----------------------------
function playArp(chordInfo, note, synth, time) {
  const intervals = ARP_INTERVALS[chordInfo.quality] || ARP_INTERVALS.dom7;

  // keep the register used by the original C-based version:
  // roots C..F# sit in octave 4, roots G..B in octave 3
  const rootIndex = (chordInfo.rootPc <= 6 ? 24 : 12) + chordInfo.rootPc;
  const noteName = stream[rootIndex + intervals[note]];

  if(noteName) synth.triggerAttackRelease(noteName, '8n', time);
}


//play the chord that is in cadence
let synthmode = document.querySelector('#synthmode');
let arptext = document.querySelector('#arptext');
let arpmode = document.querySelector('#arpmode');
let arptype = document.querySelector('#arptype');
let chordtext = document.querySelector('#chordtext');
let basstext = document.querySelector('#basstext');




synthmode.addEventListener('click', (e) => {
    let allClasses = e.target.classList;

    if(allClasses.contains('activated')) {
        allClasses.remove('activated');
        arptext.classList.add('deactivated');
        arptype.classList.add('deactivated');
        arpmode.classList.remove('activated'); 
        chordtext.classList.remove('deactivated');
        basstext.classList.remove('deactivated');  


    } else {
        allClasses.add('activated');
        arptext.classList.remove('deactivated');
        arptype.classList.remove('deactivated');
    }
})

//play with the arpeggiator
    
arpmode.addEventListener('click', (e) => {
    let allClasses = e.target.classList;

    if(synthmode.classList.contains('activated')){
      if(allClasses.contains('activated')) {
        allClasses.remove('activated');
        chordtext.classList.remove('deactivated');
        basstext.classList.remove('deactivated');
      } else {
        allClasses.add('activated');
        chordtext.classList.add('deactivated');
        basstext.classList.add('deactivated');
      }
    }

})


function playPiano(chordName, time) {
  const notes = getChordNotes(chordName);
  if(!notes) return;

  highlightChordNotes(notes);

  let containsActivated = synthmode.classList.contains('activated');
  if(containsActivated) synth.triggerAttackRelease(notes, '4n', time);
  else sampler.triggerAttackRelease(notes, '4n', time);
}


function goon(count) {
  if(pace >= plays){
    if(Number.isInteger(pace/plays)) {
      position++;

      //decolor previous element
      let previous = row.querySelector(`div:nth-child(${position})`);
      decolorLi(previous);

      modeList.forEach(item => item.classList.remove('color'));

      allChordsList.forEach(item => item.classList.remove('color'));
      allChordsList2.forEach(item => item.classList.remove('color'));


      //reset
      if(position/count == 1){
        position = 0;
      }
    }
  }
}



