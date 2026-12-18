// rules.js — everything that may happen in a duel: summoning, merging, the beat on
// which field cards attack, the enemy's countdown strike, combos and the two endings.
// The renderer only reads state; every change to a duel goes through here.

import { CONFIG } from './config.js';
import { ATTACK_BY_TIER, SUMMON_COST_BY_TIER, canMerge, cardName } from './cards.js';
import { SCREEN, drawCard } from './state.js';

function addFloater(state, text, zone, kind) {
  state.floaters.push({ text, zone, kind, bornAtMs: state.timeMs, ttlMs: 1300 });
  if (state.floaters.length > 14) state.floaters.splice(0, state.floaters.length - 14);
}

function hurtEnemy(state, amount, zone) {
  state.enemyHp = Math.max(0, state.enemyHp - amount);
  addFloater(state, `-${amount}`, zone, 'damage');
  if (state.enemyHp <= 0 && !state.over) {
    state.over = true;
    state.screen = SCREEN.WIN;
    state.lastEvent = '魔像崩塌了！衔尾炼金大成。';
  }
}

function hurtPlayer(state, amount) {
  state.playerHp = Math.max(0, state.playerHp - amount);
  addFloater(state, `-${amount}`, 'player', 'hurt');
  if (state.playerHp <= 0 && !state.over) {
    state.over = true;
    state.screen = SCREEN.LOSS;
    state.lastEvent = '炼金术士倒下了……魔像的眼睛缓缓闭合。';
  }
}

export function summonFromHand(state, handIndex, slotIndex) {
  const card = state.hand[handIndex];
  if (!card || state.field[slotIndex] || state.over) return false;
  const cost = SUMMON_COST_BY_TIER[card.tier];
  if (state.energy < cost) {
    state.lastEvent = `能量不足：召唤${cardName(card)}需要 ${cost} 点能量`;
    return false;
  }
  state.energy -= cost;
  state.field[slotIndex] = card;
  state.hand.splice(handIndex, 1);
  state.summons += 1;
  state.maxTier = Math.max(state.maxTier, card.tier);
  state.lastEvent = `召唤 ${cardName(card)}（攻 ${ATTACK_BY_TIER[card.tier]}/节拍）`;
  return true;
}

// source: { from: 'hand', index } or { from: 'field', slot }
export function mergeInto(state, source, targetSlot) {
  const target = state.field[targetSlot];
  if (!target || state.over) return false;
  let moving = null;
  if (source.from === 'hand') moving = state.hand[source.index];
  else if (source.from === 'field' && source.slot !== targetSlot) moving = state.field[source.slot];
  if (!moving || !canMerge(moving, target)) {
    state.lastEvent = '合成需要两张同元素、同阶位的卡（四阶已是顶峰）';
    return false;
  }
  if (state.energy < CONFIG.mergeCost) {
    state.lastEvent = `能量不足：合成需要 ${CONFIG.mergeCost} 点能量`;
    return false;
  }
  state.energy -= CONFIG.mergeCost;
  if (source.from === 'hand') state.hand.splice(source.index, 1);
  else state.field[source.slot] = null;

  const merged = { id: moving.id, element: target.element, tier: target.tier + 1 };
  state.field[targetSlot] = merged;
  state.merges += 1;
  state.maxTier = Math.max(state.maxTier, merged.tier);

  if (state.timeMs <= state.comboExpiresAtMs) state.combo += 1;
  else state.combo = 1;
  state.comboExpiresAtMs = state.timeMs + CONFIG.comboWindowMs;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  if (state.combo > 0 && state.combo % CONFIG.comboEnergyEvery === 0) {
    state.energy = Math.min(CONFIG.energyMax, state.energy + 1);
    addFloater(state, '+1 能量', 'energy', 'energy');
  }

  const burst = Math.round(ATTACK_BY_TIER[merged.tier] * (1 + 0.25 * (state.combo - 1)));
  state.lastEvent = `合成！${cardName(merged)} 诞生，连击 ×${state.combo}，爆发 ${burst} 伤害`;
  hurtEnemy(state, burst, `slot-${targetSlot}`);
  return true;
}

function doBeat(state) {
  state.beatCount += 1;
  for (let slot = 0; slot < state.field.length; slot += 1) {
    const card = state.field[slot];
    if (card) hurtEnemy(state, ATTACK_BY_TIER[card.tier], `slot-${slot}`);
    if (state.over) return;
  }
  state.energy = Math.min(CONFIG.energyMax, state.energy + CONFIG.energyPerBeat);
  if (state.hand.length < CONFIG.handSize) state.hand.push(drawCard(state.rng));
  state.enemyCounter -= 1;
  if (state.enemyCounter <= 0) {
    const damage = CONFIG.enemyStrikeBase + CONFIG.enemyStrikeGrowth * state.enemyStrikes;
    state.enemyStrikes += 1;
    state.enemyCounter = CONFIG.enemyCounterBeats;
    state.lastEvent = `魔像反击！衔尾重击造成 ${damage} 点伤害`;
    hurtPlayer(state, damage);
  }
}

export function tick(state, dtMs) {
  if (state.over) return;
  state.timeMs += dtMs;
  if (state.combo > 0 && state.timeMs > state.comboExpiresAtMs) state.combo = 0;
  state.floaters = state.floaters.filter((f) => state.timeMs - f.bornAtMs < f.ttlMs);
  state.beatCarryMs += dtMs;
  while (state.beatCarryMs >= CONFIG.beatMs && !state.over) {
    state.beatCarryMs -= CONFIG.beatMs;
    doBeat(state);
  }
}
