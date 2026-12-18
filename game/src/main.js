// main.js — bootstrap: fits the 1280x800 stage to the window, owns the screen flow
// (title -> battle -> win/loss -> battle), runs the duel clock, and answers ?shot=.

import { CONFIG } from './config.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { tick } from './rules.js';
import { setupShot } from './shots.js';
import { SCREEN, createDuel } from './state.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const ui = { selected: null, cursorSlot: 0, inBattle: false };

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  root.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') ?? 1) || 1;
  const { screen, state } = setupShot(shot, seed);
  root.classList.add('frozen');
  render(root, screen, state, ui);
} else {
  let screen = SCREEN.TITLE;
  const state = createDuel((Date.now() % 1000003) + 1);
  let dirty = true;
  const requestRender = () => {
    dirty = true;
  };

  function startDuel() {
    Object.assign(state, createDuel((Date.now() % 1000003) + 1));
    ui.selected = null;
    ui.cursorSlot = 0;
    screen = SCREEN.BATTLE;
    ui.inBattle = true;
    dirty = true;
  }

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    if (button.dataset.action === 'start' || button.dataset.action === 'restart') startDuel();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && screen !== SCREEN.BATTLE) startDuel();
  });

  attachInput(root, state, ui, requestRender);

  let lastTs = performance.now();
  let lastBeat = -1;
  let lastScreen = '';
  let lastFloaterCount = -1;
  function frame(ts) {
    const dt = Math.min(100, ts - lastTs);
    lastTs = ts;
    if (screen === SCREEN.BATTLE) {
      tick(state, dt);
      if (state.screen !== SCREEN.BATTLE) {
        screen = state.screen;
        ui.inBattle = false;
        dirty = true;
      }
    }
    const beatFill = document.getElementById('beat-fill');
    if (beatFill) beatFill.style.width = `${(state.beatCarryMs / CONFIG.beatMs) * 100}%`;
    if (dirty || screen !== lastScreen || state.beatCount !== lastBeat || state.floaters.length !== lastFloaterCount) {
      render(root, screen, state, ui);
      lastScreen = screen;
      lastBeat = state.beatCount;
      lastFloaterCount = state.floaters.length;
      dirty = false;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
