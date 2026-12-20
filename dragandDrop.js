let leftChordParentNode = document.querySelector('.grid_chords1');
let rightChordParentNode = document.querySelector('.grid_chords2');

let cadenceParentNode = document.querySelector('#cadence');
let trashcan = document.querySelector('#trashbutton');

// chord element currently being dragged (palettes or cadence)
let draggedChordEl = null;

//Drag and Drop EventListeners

//Drag from left / right chords
function onPaletteDragStart(e) {
    const source = e.target.closest('.chords');
    if (!source) return;
    draggedChordEl = source;
}

//Drag from cadence (move to another slot or delete)
function onCadenceDragStart(e) {
    const source = e.target.closest('.chords');
    if (!source || !cadenceParentNode.contains(source)) return;
    draggedChordEl = source;
    trashcan.className = 'active';
}

function onCadenceDragOver(e) {
    e.preventDefault();
}

function onCadenceDrop(e) {
    e.preventDefault();
    if (!draggedChordEl) return;

    const target = e.target.closest('#cadence > div');
    if (!target || target.classList.contains('blocked')) return;

    const fromCadence = cadenceParentNode.contains(draggedChordEl);

    if (fromCadence) {
        //move to an empty slot
        if (target === draggedChordEl || !target.classList.contains('empty')) return;

        target.className = draggedChordEl.className;
        target.textContent = draggedChordEl.textContent;
        target.dataset.chordId = draggedChordEl.dataset.chordId;
        target.setAttribute('draggable', true);

        draggedChordEl.className = '';
        draggedChordEl.classList.add('empty');
        draggedChordEl.textContent = '';
        draggedChordEl.innerHTML = '<i class="add_svg far fa-plus-square"></i>';
        draggedChordEl.removeAttribute('draggable');
        delete draggedChordEl.dataset.chordId;
    } else {
        //place a chord from the palettes into the slot (overwrite allowed)
        target.className = '';
        target.textContent = draggedChordEl.textContent;
        target.dataset.chordId = draggedChordEl.id;
        target.setAttribute('draggable', true);

        const dragClasses = draggedChordEl.classList;
        for (let i = 0; i < dragClasses.length; i++) {
            target.classList.add(dragClasses[i]);
        }
    }
}

function onTrashDragOver(e) {
    e.preventDefault();
}

function onTrashDrop(e) {
    e.preventDefault();
    if (!draggedChordEl) return;

    const slot = draggedChordEl.closest('#cadence > div');
    if (!slot) return;

    slot.className = '';
    slot.classList.add('empty');
    slot.textContent = '';
    slot.innerHTML = '<i class="add_svg far fa-plus-square"></i>';
    slot.removeAttribute('draggable');
    delete slot.dataset.chordId;
}

function onDragEnd() {
    trashcan.className = '';
    draggedChordEl = null;
}

leftChordParentNode.addEventListener('dragstart', onPaletteDragStart);
if (rightChordParentNode) rightChordParentNode.addEventListener('dragstart', onPaletteDragStart);
cadenceParentNode.addEventListener('dragstart', onCadenceDragStart);
cadenceParentNode.addEventListener('dragover', onCadenceDragOver);
cadenceParentNode.addEventListener('drop', onCadenceDrop);
trashcan.addEventListener('dragover', onTrashDragOver);
trashcan.addEventListener('drop', onTrashDrop);
document.addEventListener('dragend', onDragEnd);

// function addElement(e) {

    // if(e.target !== e.currentTarget) {
    //   var chordlist = document.getElementById("cadence");

    //   if(chordlist.childElementCount < 8){
    //     var clickedItem = e.target;
    //     var elem = document.createElement("li");

    //     //giving attrs and so on
    //     const allClasses = clickedItem.classList;
    //     console.log(allClasses)
    //     elem.classList.add(allClasses[0], allClasses[1]);

    //     elem.textContent = clickedItem.textContent;
    //     elem.setAttribute('draggable', 'true');

    //     //where to append
    //     chordlist.appendChild(elem);
    //   }
    // }
    // e.preventDefault();

//   }
