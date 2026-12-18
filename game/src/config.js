// config.js — every tuning number for Ouroboros Alchemy Duel lives here, in one place,
// so balancing is a numbers change, not a code excavation.

export const CONFIG = {
  // Combatants
  playerHp: 100,
  enemyHp: 750,

  // Rhythm: one beat every beatMs; on each beat every field card attacks once.
  beatMs: 2200,

  // Energy: spent to summon and merge, refilled on beats and by combos.
  energyStart: 6,
  energyMax: 14,
  energyPerBeat: 2,
  mergeCost: 1,

  // Hand and field shape
  handSize: 5,
  fieldSlots: 6,
  tier2DrawChance: 0.15,

  // The enemy strikes when its countdown reaches zero, then the countdown resets.
  // Strike damage grows with every strike so a passive player always loses in time.
  enemyCounterBeats: 6,
  enemyStrikeBase: 8,
  enemyStrikeGrowth: 2,

  // Combo: merges chained inside comboWindowMs raise the combo count; a merge's burst
  // damage is the new tier's attack, grown by a quarter for each combo step past one.
  comboWindowMs: 4000,
  comboEnergyEvery: 3,
};
