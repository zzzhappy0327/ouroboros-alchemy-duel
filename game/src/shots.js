// shots.js — the screenshot scenes behind ?shot=title|play|win|loss&seed=N.
// Each scene plays the real rules forward from a fresh duel, steered by a simple
// autopilot, then freezes: the frame is a moment a real game genuinely reached.

import { SUMMON_COST_BY_TIER, canMerge } from './cards.js';
import { CONFIG } from './config.js';
import { mergeInto, summonFromHand, tick } from './rules.js';
import { SCREEN, createDuel } from './state.js';

const STEP_MS = 200;

/** One autopilot decision: merge when a merge exists, else summon the cheapest card. */
function autopilotAct(state) {
  for (let slot = 0; slot < state.field.length; slot += 1) {
    const target = state.field[slot];
    if (!target) continue;
    for (let i = 0; i < state.hand.length; i += 1) {
      if (canMerge(state.hand[i], target)) return mergeInto(state, { from: 'hand', index: i }, slot);
    }
    for (let other = 0; other < state.field.length; other += 1) {
      if (other !== slot && state.field[other] && canMerge(state.field[other], target)) {
        return mergeInto(state, { from: 'field', slot: other }, slot);
      }
    }
  }
  let best = -1;
  for (let i = 0; i < state.hand.length; i += 1) {
    if (state.energy >= SUMMON_COST_BY_TIER[state.hand[i].tier]) {
      if (best < 0 || state.hand[i].tier < state.hand[best].tier) best = i;
    }
  }
  if (best >= 0) {
    const empty = state.field.indexOf(null);
    if (empty >= 0) return summonFromHand(state, best, empty);
  }
  return false;
}

/** A passive pilot for the loss scene: fills at most three slots, never merges. */
function passiveAct(state) {
  const filled = state.field.filter(Boolean).length;
  if (filled >= 3) return false;
  const index = state.hand.findIndex((c) => c.tier === 1);
  if (index < 0) return false;
  const empty = state.field.indexOf(null);
  if (empty < 0) return false;
  return summonFromHand(state, index, empty);
}

function simulate(state, act, until, maxMs, actEvery = 1) {
  let guard = 0;
  while (!until(state) && state.timeMs < maxMs && guard < 6000) {
    guard += 1;
    if (guard % actEvery === 0) act(state);
    tick(state, STEP_MS);
    if (state.over) break;
  }
}

/**
 * The play scene: the autopilot plays a real duel and the frame freezes at the
 * first moment that reads as mid-battle — a grown field, a wounded golem, a live
 * combo and a full fanned hand. (The shipped screenshots use a seed whose duel
 * reaches such a moment; any other seed simply freezes at its own best moment.)
 */
function buildPlayScene(state) {
  const posterMoment = (s) =>
    s.merges >= 3 &&
    s.combo >= 2 &&
    s.maxTier >= 3 &&
    s.hand.length >= 4 &&
    s.field.filter(Boolean).length >= 4 &&
    s.enemyHp > 200 &&
    s.enemyHp < 570 &&
    s.playerHp >= 40;
  let guard = 0;
  while (!state.over && state.timeMs < 240_000 && guard < 2400) {
    guard += 1;
    autopilotAct(state);
    tick(state, STEP_MS);
    if (posterMoment(state)) break;
  }
}

export function setupShot(kind, seed) {
  if (kind === 'title') return { screen: SCREEN.TITLE, state: createDuel(seed) };
  const state = createDuel(seed);
  if (kind === 'play') {
    buildPlayScene(state);
  } else if (kind === 'win') {
    simulate(state, autopilotAct, (s) => s.over, 600_000);
  } else if (kind === 'loss') {
    simulate(state, passiveAct, (s) => s.over, 600_000);
  }
  return { screen: state.screen, state };
}
