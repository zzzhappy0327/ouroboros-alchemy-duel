// input.js — gestures for the battle table: drag a card onto a slot or another card,
// click-to-select as a fallback, and a full keyboard path (pick, aim, drop).
// It never touches the duel directly; it translates gestures into rules calls.

import { mergeInto, summonFromHand } from './rules.js';

function sourceOf(node) {
  if (node.dataset.handIndex !== undefined) return { from: 'hand', index: Number(node.dataset.handIndex) };
  if (node.dataset.fieldSlot !== undefined) return { from: 'field', slot: Number(node.dataset.fieldSlot) };
  return null;
}

function slotAtPoint(x, y) {
  const hit = document.elementFromPoint(x, y);
  if (!hit) return null;
  const fieldCard = hit.closest('[data-field-slot]');
  if (fieldCard) return Number(fieldCard.dataset.fieldSlot);
  const slot = hit.closest('[data-slot]');
  if (slot) return Number(slot.dataset.slot);
  return null;
}

/** Apply a chosen source card to a field slot: merge if occupied, summon if empty. */
export function applyToSlot(state, source, slot) {
  if (state.field[slot]) return mergeInto(state, source, slot);
  if (source.from === 'hand') return summonFromHand(state, source.index, slot);
  return false;
}

export function attachInput(root, state, ui, requestRender) {
  let drag = null;

  root.addEventListener('pointerdown', (event) => {
    const cardNode = event.target.closest('.hand-card, .field-card');
    if (!cardNode || state.over || !ui.inBattle) return;
    const source = sourceOf(cardNode);
    if (!source) return;
    drag = { source, startX: event.clientX, startY: event.clientY, ghost: null, moved: false };
  });

  root.addEventListener('pointermove', (event) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 7) {
      drag.moved = true;
      const sourceNode = root.querySelector(
        drag.source.from === 'hand'
          ? `[data-hand-index="${drag.source.index}"]`
          : `[data-field-slot="${drag.source.slot}"]`,
      );
      if (sourceNode) {
        drag.ghost = sourceNode.cloneNode(true);
        drag.ghost.classList.add('drag-ghost');
        drag.ghost.style.width = `${sourceNode.offsetWidth}px`;
        drag.ghost.style.height = `${sourceNode.offsetHeight}px`;
        document.body.append(drag.ghost);
        document.body.classList.add('dragging');
      }
    }
    if (drag.ghost) {
      drag.ghost.style.left = `${event.clientX}px`;
      drag.ghost.style.top = `${event.clientY}px`;
      const slot = slotAtPoint(event.clientX, event.clientY);
      if (slot !== null && slot !== ui.cursorSlot) {
        ui.cursorSlot = slot;
        requestRender();
      }
    }
  });

  root.addEventListener('pointerup', (event) => {
    if (!drag) return;
    const finished = drag;
    drag = null;
    if (finished.ghost) {
      finished.ghost.remove();
      document.body.classList.remove('dragging');
    }
    if (state.over) return;
    if (finished.moved) {
      const slot = slotAtPoint(event.clientX, event.clientY);
      ui.selected = null;
      if (slot !== null) applyToSlot(state, finished.source, slot);
    } else if (
      ui.selected &&
      finished.source.from === 'field' &&
      !(ui.selected.from === 'field' && ui.selected.slot === finished.source.slot)
    ) {
      applyToSlot(state, ui.selected, finished.source.slot);
      ui.selected = null;
    } else if (ui.selected && finished.source.from === 'hand' && ui.selected.from === 'hand' && ui.selected.index === finished.source.index) {
      ui.selected = null;
    } else {
      ui.selected = finished.source;
    }
    requestRender();
  });

  window.addEventListener('keydown', (event) => {
    if (state.over || !ui.inBattle) return;
    if (event.key >= '1' && event.key <= '9') {
      const index = Number(event.key) - 1;
      if (index < state.hand.length) {
        ui.selected = { from: 'hand', index };
        requestRender();
      }
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      ui.cursorSlot = Math.min(state.field.length - 1, ui.cursorSlot + 1);
      requestRender();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      ui.cursorSlot = Math.max(0, ui.cursorSlot - 1);
      requestRender();
    } else if (event.key === 'Enter' && ui.selected) {
      applyToSlot(state, ui.selected, ui.cursorSlot);
      ui.selected = null;
      requestRender();
    } else if (event.key === 'Escape') {
      ui.selected = null;
      requestRender();
    }
  });
}
