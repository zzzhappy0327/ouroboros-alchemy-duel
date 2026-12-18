// render.js — draws every screen of the duel as DOM: the title poster, the battle
// table (enemy, alchemy circle, field, fanned hand, stat rail) and the two endings.
// Pure presentation: it reads state and emits elements; input.js wires the gestures.

import { CONFIG } from './config.js';
import { ATTACK_BY_TIER, ELEMENTS, ELEMENT_KEYS, SUMMON_COST_BY_TIER, cardName } from './cards.js';
import { SCREEN } from './state.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** The ouroboros: a golden serpent ring biting its own tail, runes around the rim. */
export function ouroborosSvg(size, className) {
  const ticks = [];
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const r1 = 86;
    const r2 = i % 6 === 0 ? 74 : 79;
    ticks.push(
      `<line x1="${(100 + r1 * Math.cos(a)).toFixed(1)}" y1="${(100 + r1 * Math.sin(a)).toFixed(1)}" x2="${(100 + r2 * Math.cos(a)).toFixed(1)}" y2="${(100 + r2 * Math.sin(a)).toFixed(1)}" />`,
    );
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  if (className) svg.setAttribute('class', className);
  svg.innerHTML = `
    <g class="ring-ticks">${ticks.join('')}</g>
    <circle class="ring-body" cx="100" cy="100" r="66" />
    <circle class="ring-inner" cx="100" cy="100" r="52" />
    <path class="serpent-head" d="M100 18 L118 40 L100 52 L84 42 Z" />
    <circle class="serpent-eye" cx="103" cy="38" r="3.4" />
    <path class="serpent-tail" d="M88 20 Q100 8 114 16 L104 30 Q96 24 88 20 Z" />`;
  return svg;
}

/** One card face: cost badge, element glyph, tier pips, name and attack value. */
export function cardElement(card, extraClass) {
  const meta = ELEMENTS[card.element];
  const node = el('div', `card el-${card.element} tier-${card.tier} ${extraClass ?? ''}`);
  node.style.setProperty('--el-color', meta.color);
  node.style.setProperty('--el-deep', meta.deep);
  const cost = el('div', 'card-cost', String(SUMMON_COST_BY_TIER[card.tier]));
  cost.title = '召唤所需能量';
  const pips = el('div', 'card-pips', '◆'.repeat(card.tier));
  const glyph = el('div', 'card-glyph', meta.label);
  const name = el('div', 'card-name', cardName(card));
  const attack = el('div', 'card-attack', `攻 ${ATTACK_BY_TIER[card.tier]}`);
  node.append(cost, pips, glyph, name, attack);
  return node;
}

function cardBack() {
  const node = el('div', 'card card-back');
  node.append(el('div', 'back-ring', '衔'));
  return node;
}

function hpBar(label, value, max, className) {
  const wrap = el('div', `hpbar ${className}`);
  const head = el('div', 'hpbar-head');
  head.append(el('span', 'hpbar-label', label), el('span', 'hpbar-value', `${value} / ${max}`));
  const track = el('div', 'hpbar-track');
  const fill = el('div', 'hpbar-fill');
  fill.style.width = `${Math.max(0, (value / max) * 100)}%`;
  track.append(fill);
  wrap.append(head, track);
  return wrap;
}

function renderTitle(root) {
  const screen = el('div', 'screen title-screen');
  const ring = el('div', 'title-ring');
  ring.append(ouroborosSvg(300, 'ouroboros-spin'));
  const title = el('h1', 'game-title', '衔尾炼金');
  const sub = el('div', 'game-subtitle', '元 素 合 成 对 决');
  const subEn = el('div', 'game-subtitle-en', 'OUROBOROS ALCHEMY DUEL');
  const showcase = el('div', 'title-showcase');
  for (const key of ELEMENT_KEYS) showcase.append(cardElement({ element: key, tier: 4 }, 'showcase-card'));
  const start = el('button', 'big-button', '开始炼金');
  start.dataset.action = 'start';
  const how = el(
    'div',
    'title-how',
    '拖拽手牌召唤 · 两张同元素同阶位合成进化 · 场上的卡每个节拍自动攻击魔像 · 在反击倒计时归零前击碎它',
  );
  screen.append(ring, title, sub, subEn, showcase, start, how);
  root.append(screen);
}

function renderEnemyZone(state) {
  const zone = el('div', 'enemy-zone');
  const backs = el('div', 'enemy-backs');
  for (let i = 0; i < 5; i += 1) backs.append(cardBack());
  const enemy = el('div', 'enemy-core');
  const ringWrap = el('div', 'enemy-ring');
  ringWrap.append(ouroborosSvg(168, 'ouroboros-slow'));
  const face = el('div', 'enemy-face');
  face.append(el('div', 'enemy-eyes', '◉ ◉'), el('div', 'enemy-name', '衔尾魔像'));
  enemy.append(ringWrap, face);
  const side = el('div', 'enemy-side');
  side.append(hpBar('魔像生命', state.enemyHp, CONFIG.enemyHp, 'enemy-hp'));
  const counter = el('div', 'enemy-counter');
  counter.append(el('span', 'counter-label', '反击'), el('span', 'counter-value', String(state.enemyCounter)));
  side.append(counter);
  zone.append(backs, enemy, side);
  return zone;
}

function renderField(state, ui) {
  const zone = el('div', 'field-zone');
  const circle = el('div', 'alchemy-circle');
  circle.append(ouroborosSvg(430, 'ouroboros-faint'));
  zone.append(circle);
  const slots = el('div', 'field-slots');
  state.field.forEach((card, slot) => {
    const cell = el('div', 'field-slot');
    cell.dataset.slot = String(slot);
    if (ui.cursorSlot === slot) cell.classList.add('cursor');
    if (card) {
      const node = cardElement(card, 'field-card');
      node.dataset.fieldSlot = String(slot);
      if (ui.selected?.from === 'field' && ui.selected.slot === slot) node.classList.add('selected');
      cell.append(node);
    } else {
      cell.append(el('div', 'slot-hint', '召唤位'));
    }
    slots.append(cell);
  });
  zone.append(slots);
  return zone;
}

function renderHand(state, ui) {
  const zone = el('div', 'hand-zone');
  const fan = el('div', 'hand-fan');
  const n = state.hand.length;
  state.hand.forEach((card, index) => {
    const node = cardElement(card, 'hand-card');
    node.dataset.handIndex = String(index);
    const spread = n > 1 ? (index - (n - 1) / 2) : 0;
    node.style.setProperty('--fan-rot', `${spread * 5}deg`);
    node.style.setProperty('--fan-y', `${Math.abs(spread) * 7}px`);
    if (ui.selected?.from === 'hand' && ui.selected.index === index) node.classList.add('selected');
    fan.append(node);
  });
  if (n === 0) fan.append(el('div', 'hand-empty', '手牌已空 · 等待节拍抽牌'));
  zone.append(fan);
  return zone;
}

function renderRail(state) {
  const rail = el('div', 'stat-rail');
  rail.append(hpBar('炼金术士', state.playerHp, CONFIG.playerHp, 'player-hp'));
  const energy = el('div', 'rail-block');
  energy.append(el('div', 'rail-label', '能量'));
  const pips = el('div', 'energy-pips');
  for (let i = 0; i < CONFIG.energyMax; i += 1) {
    pips.append(el('span', `energy-pip${i < state.energy ? ' lit' : ''}`));
  }
  energy.append(pips, el('div', 'rail-big', String(state.energy)));
  const combo = el('div', 'rail-block');
  combo.append(el('div', 'rail-label', '连击'), el('div', `rail-combo${state.combo > 0 ? ' hot' : ''}`, `×${state.combo}`));
  const chains = el('div', 'rail-block chains');
  chains.append(el('div', 'rail-label', '合成链'));
  for (const key of ELEMENT_KEYS) {
    const meta = ELEMENTS[key];
    const row = el('div', 'chain-row', meta.names.join(' → '));
    row.style.setProperty('--el-color', meta.color);
    chains.append(row);
  }
  const keys = el('div', 'rail-keys', '数字键选牌 · 方向键选位 · Enter 放下 · Esc 取消');
  rail.append(energy, combo, chains, keys);
  return rail;
}

function renderFloaters(state) {
  const layer = el('div', 'floater-layer');
  for (const f of state.floaters) {
    const node = el('div', `floater kind-${f.kind}`, f.text);
    node.dataset.zone = f.zone;
    layer.append(node);
  }
  return layer;
}

function renderBattle(root, state, ui) {
  const screen = el('div', 'screen battle-screen');
  const main = el('div', 'battle-main');
  main.append(renderEnemyZone(state), renderField(state, ui), renderHand(state, ui));
  const event = el('div', 'event-line', state.lastEvent);
  const beat = el('div', 'beat-track');
  const beatFill = el('div', 'beat-fill');
  beatFill.id = 'beat-fill';
  beat.append(beatFill);
  main.append(event, beat);
  screen.append(main, renderRail(state), renderFloaters(state));
  root.append(screen);
}

function renderEnd(root, state, won) {
  const screen = el('div', `screen end-screen ${won ? 'win' : 'loss'}`);
  const ring = el('div', 'end-ring');
  ring.append(ouroborosSvg(220, won ? 'ouroboros-spin' : 'ouroboros-dim'));
  const headline = el('h1', 'end-title', won ? '炼 金 大 成' : '魔 像 未 碎');
  const verdict = el(
    'div',
    'end-verdict',
    won ? '衔尾魔像崩塌，炼成阵的光芒洒满大地' : '炼金术士倒下了……但衔尾蛇仍在等待下一次轮回',
  );
  const stats = el('div', 'end-stats');
  const seconds = Math.round(state.timeMs / 1000);
  const rows = [
    ['坚持节拍', `${state.beatCount}`],
    ['用时', `${Math.floor(seconds / 60)}分${seconds % 60}秒`],
    ['合成次数', `${state.merges}`],
    ['最高连击', `×${state.maxCombo}`],
    ['最高阶位', `${state.maxTier} 阶`],
    ['召唤次数', `${state.summons}`],
  ];
  for (const [k, v] of rows) {
    const cell = el('div', 'end-stat');
    cell.append(el('div', 'end-stat-value', v), el('div', 'end-stat-label', k));
    stats.append(cell);
  }
  const again = el('button', 'big-button', '再来一局');
  again.dataset.action = 'restart';
  screen.append(ring, headline, verdict, stats, again);
  root.append(screen);
}

export function render(root, screen, state, ui) {
  root.textContent = '';
  if (screen === SCREEN.TITLE) renderTitle(root);
  else if (screen === SCREEN.WIN) renderEnd(root, state, true);
  else if (screen === SCREEN.LOSS) renderEnd(root, state, false);
  else renderBattle(root, state, ui);
}
