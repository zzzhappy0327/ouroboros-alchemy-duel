// cards.js — the sixteen cards of the duel: four elements, four tiers each.
// A card is { element, tier }; two cards of the same element and tier merge into tier + 1.

export const ELEMENTS = {
  fire: {
    label: '火',
    color: '#ff7b2e',
    deep: '#8f1d04',
    names: ['火苗', '火焰', '怒炎', '爆炎'],
  },
  water: {
    label: '水',
    color: '#38b6ff',
    deep: '#0b3d75',
    names: ['水滴', '溪流', '浪潮', '海啸'],
  },
  wind: {
    label: '风',
    color: '#37f2c8',
    deep: '#065f4d',
    names: ['微风', '疾风', '旋风', '风暴'],
  },
  earth: {
    label: '土',
    color: '#ffb02e',
    deep: '#6e4405',
    names: ['碎石', '岩石', '山峦', '地核'],
  },
};

export const ELEMENT_KEYS = Object.keys(ELEMENTS);
export const MAX_TIER = 4;

// Attack dealt per beat by a field card of each tier (index 0 unused).
export const ATTACK_BY_TIER = [0, 2, 5, 12, 28];

// Energy cost to summon a card of each tier from hand (index 0 unused).
export const SUMMON_COST_BY_TIER = [0, 1, 2, 3, 4];

export function cardName(card) {
  return ELEMENTS[card.element].names[card.tier - 1];
}

export function canMerge(a, b) {
  return a.element === b.element && a.tier === b.tier && a.tier < MAX_TIER;
}
