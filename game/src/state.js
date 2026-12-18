// state.js — the shape of one duel and how a fresh duel is dealt.

import { CONFIG } from './config.js';
import { ELEMENT_KEYS } from './cards.js';
import { createRng } from './rng.js';

export const SCREEN = { TITLE: 'title', BATTLE: 'battle', WIN: 'win', LOSS: 'loss' };

let cardSeq = 0;

export function drawCard(rng) {
  const element = ELEMENT_KEYS[Math.floor(rng() * ELEMENT_KEYS.length)];
  const tier = rng() < CONFIG.tier2DrawChance ? 2 : 1;
  cardSeq += 1;
  return { id: cardSeq, element, tier };
}

export function createDuel(seed) {
  const rng = createRng(seed);
  const state = {
    screen: SCREEN.BATTLE,
    rng,
    seed,
    timeMs: 0,
    beatCount: 0,
    beatCarryMs: 0,
    playerHp: CONFIG.playerHp,
    enemyHp: CONFIG.enemyHp,
    energy: CONFIG.energyStart,
    hand: [],
    field: new Array(CONFIG.fieldSlots).fill(null),
    enemyCounter: CONFIG.enemyCounterBeats,
    enemyStrikes: 0,
    combo: 0,
    comboExpiresAtMs: -1,
    maxCombo: 0,
    merges: 0,
    summons: 0,
    maxTier: 1,
    floaters: [],
    lastEvent: '开局 · 把手牌拖到炼金阵上召唤，或拖到同元素同阶位的卡上合成',
    over: false,
  };
  for (let i = 0; i < CONFIG.handSize; i += 1) state.hand.push(drawCard(rng));
  return state;
}
